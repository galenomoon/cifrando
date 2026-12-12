import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AppUpdate, ReportUpdateProgress } from '../services/app-update/app-update'
import { OfflineError } from '../services/offline-error'
import { AppUpdateControls } from './app-update-controls'

const shell = vi.hoisted(() => ({ isNative: false, checkForAppUpdate: vi.fn() }))

vi.mock('@capacitor/core', async importOriginal => {
  const actual = await importOriginal<typeof import('@capacitor/core')>()
  return { ...actual, Capacitor: { ...actual.Capacitor, isNativePlatform: () => shell.isNative } }
})
vi.mock('../services/app-update/check-for-app-update', () => ({ checkForAppUpdate: shell.checkForAppUpdate }))

function createDeferred() {
  let resolve: () => void = () => undefined
  let reject: (error: unknown) => void = () => undefined
  const promise = new Promise<void>((settle, fail) => {
    resolve = settle
    reject = fail
  })
  return { promise, resolve, reject }
}

function offerUpdate() {
  const download = createDeferred()
  let reportProgress: ReportUpdateProgress = () => undefined
  const update: AppUpdate = {
    version: '1.0.60',
    install: onProgress => {
      reportProgress = onProgress
      return download.promise
    },
  }
  shell.checkForAppUpdate.mockResolvedValue(update)
  return { download, reportProgress: (fraction: number | null) => act(() => reportProgress(fraction)) }
}

describe('Controles de atualização do app', () => {
  beforeEach(() => {
    shell.isNative = false
    shell.checkForAppUpdate.mockReset()
  })

  it('procura sozinho ao abrir e avisa quando já está na última versão', async () => {
    shell.checkForAppUpdate.mockResolvedValue(null)
    render(<AppUpdateControls />)
    expect(screen.getByRole('button', { name: 'Procurando atualização…' })).toBeDisabled()
    expect(await screen.findByText('Você já está na versão mais recente.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Procurar atualização' })).toBeEnabled()
  })

  it('explica a falha e deixa procurar de novo', async () => {
    shell.checkForAppUpdate.mockRejectedValue(new OfflineError())
    render(<AppUpdateControls />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão: conecte-se para procurar e baixar atualizações')
    shell.checkForAppUpdate.mockResolvedValue(null)
    await userEvent.click(screen.getByRole('button', { name: 'Procurar atualização' }))
    expect(await screen.findByText('Você já está na versão mais recente.')).toBeInTheDocument()
  })

  it('no Android mostra o progresso do download e pede para confirmar no instalador', async () => {
    shell.isNative = true
    const { download, reportProgress } = offerUpdate()
    render(<AppUpdateControls />)
    await userEvent.click(await screen.findByRole('button', { name: 'Atualizar para a versão 1.0.60' }))
    expect(screen.getByRole('button', { name: 'Baixando 1.0.60… 0%' })).toBeDisabled()
    reportProgress(0.426)
    expect(screen.getByRole('button', { name: 'Baixando 1.0.60… 43%' })).toBeInTheDocument()
    reportProgress(null)
    expect(screen.getByRole('button', { name: 'Baixando 1.0.60…' })).toBeInTheDocument()
    await act(async () => download.resolve())
    expect(screen.getByText(/Confirme a instalação da versão 1.0.60 na tela do Android/)).toBeInTheDocument()
  })

  it('no Mac segue baixando até o app reabrir sozinho', async () => {
    const { download } = offerUpdate()
    render(<AppUpdateControls />)
    await userEvent.click(await screen.findByRole('button', { name: 'Atualizar para a versão 1.0.60' }))
    await act(async () => download.resolve())
    expect(screen.getByRole('button', { name: 'Baixando 1.0.60… 0%' })).toBeInTheDocument()
  })

  it('explica quando o download falha', async () => {
    const { download } = offerUpdate()
    render(<AppUpdateControls />)
    await userEvent.click(await screen.findByRole('button', { name: 'Atualizar para a versão 1.0.60' }))
    await act(async () => download.reject(new Error('Download interrompido')))
    expect(screen.getByRole('alert')).toHaveTextContent('Download interrompido')
  })

  it('ignora a resposta que chega depois de sair da tela', async () => {
    const check = createDeferred()
    shell.checkForAppUpdate.mockReturnValue(check.promise.then(() => null))
    const { unmount } = render(<AppUpdateControls />)
    unmount()
    await act(async () => check.resolve())
    expect(shell.checkForAppUpdate).toHaveBeenCalledTimes(1)
  })
})
