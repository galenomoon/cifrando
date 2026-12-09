import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'

const shell = vi.hoisted(() => ({ isAndroid: false, isMac: false }))
const nativePlugins = vi.hoisted(() => ({
  downloadFile: vi.fn(),
  openFile: vi.fn(),
  progressListener: null as null | ((status: { bytes: number; contentLength: number; lengthComputable: boolean }) => void),
  macCheck: vi.fn(),
  relaunch: vi.fn(),
}))

vi.mock('@capacitor/core', async importOriginal => {
  const actual = await importOriginal<typeof import('@capacitor/core')>()
  return { ...actual, Capacitor: { ...actual.Capacitor, isNativePlatform: () => shell.isAndroid } }
})
vi.mock('../utils/is-desktop-shell', () => ({ isDesktopShell: () => shell.isMac }))
vi.mock('../utils/read-app-version', () => ({ readAppVersion: () => '1.0.57' }))
vi.mock('@capacitor/filesystem', () => ({
  Directory: { Cache: 'CACHE' },
  Filesystem: { getUri: vi.fn().mockResolvedValue({ uri: 'file:///cache/cifrando-update.apk' }) },
}))
vi.mock('@capacitor/file-transfer', () => ({
  FileTransfer: {
    addListener: vi.fn(async (_event: string, listener: typeof nativePlugins.progressListener) => {
      nativePlugins.progressListener = listener
      return { remove: vi.fn() }
    }),
    downloadFile: nativePlugins.downloadFile,
  },
}))
vi.mock('@capawesome-team/capacitor-file-opener', () => ({ FileOpener: { openFile: nativePlugins.openFile } }))
vi.mock('@tauri-apps/plugin-updater', () => ({ check: nativePlugins.macCheck }))
vi.mock('@tauri-apps/plugin-process', () => ({ relaunch: nativePlugins.relaunch }))

const LATEST_ANDROID = { buildNumber: 60, version: '1.0.60', downloadUrl: 'https://github.com/galenomoon/cifrando-releases/releases/download/build-60/cifrando.apk' }

function stubLatestAndroidRelease(respond: () => Promise<unknown>) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      if (url.includes('/api/app/android/latest')) return respond()
      return Promise.reject(new TypeError('Failed to fetch'))
    }),
  )
}

function respondJson(body: unknown, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: async () => body })
}

async function openAccountDialog() {
  renderAppAt('/')
  await userEvent.click(screen.getAllByRole('button', { name: 'Entrar' })[0])
  return screen.findByRole('dialog', { name: 'Entre para sincronizar' })
}

describe('Atualizar o app', () => {
  beforeEach(async () => {
    await resetDatabase()
    shell.isAndroid = false
    shell.isMac = false
    nativePlugins.downloadFile.mockReset()
    nativePlugins.openFile.mockReset()
    nativePlugins.macCheck.mockReset()
    nativePlugins.relaunch.mockReset()
  })
  afterEach(() => vi.unstubAllGlobals())

  it('no Android baixa o APK novo e abre o instalador', async () => {
    shell.isAndroid = true
    stubLatestAndroidRelease(() => respondJson(LATEST_ANDROID))
    nativePlugins.downloadFile.mockImplementation(async () => {
      nativePlugins.progressListener?.({ bytes: 50, contentLength: 100, lengthComputable: true })
      return { path: 'file:///cache/cifrando-update.apk' }
    })
    const dialog = await openAccountDialog()
    await userEvent.click(await within(dialog).findByRole('button', { name: 'Atualizar para a versão 1.0.60' }))
    expect(await within(dialog).findByText(/Confirme a instalação da versão 1.0.60/)).toBeInTheDocument()
    expect(nativePlugins.downloadFile).toHaveBeenCalledWith({ url: LATEST_ANDROID.downloadUrl, path: 'file:///cache/cifrando-update.apk', progress: true })
    expect(nativePlugins.openFile).toHaveBeenCalledWith({ path: 'file:///cache/cifrando-update.apk', mimeType: 'application/vnd.android.package-archive' })
  })

  it('no Android avisa quando já está na última versão', async () => {
    shell.isAndroid = true
    stubLatestAndroidRelease(() => respondJson({ ...LATEST_ANDROID, buildNumber: 57, version: '1.0.57' }))
    const dialog = await openAccountDialog()
    expect(await within(dialog).findByText('Você já está na versão mais recente.')).toBeInTheDocument()
  })

  it('explica quando está sem conexão e deixa tentar de novo', async () => {
    shell.isAndroid = true
    stubLatestAndroidRelease(() => Promise.reject(new TypeError('Failed to fetch')))
    const dialog = await openAccountDialog()
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Sem conexão: conecte-se para procurar e baixar atualizações')
    stubLatestAndroidRelease(() => respondJson(LATEST_ANDROID))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Procurar atualização' }))
    expect(await within(dialog).findByRole('button', { name: 'Atualizar para a versão 1.0.60' })).toBeInTheDocument()
  })

  it('no Mac usa o atualizador do app e reabre', async () => {
    shell.isMac = true
    const downloadAndInstall = vi.fn(async (onEvent: (event: unknown) => void) => {
      onEvent({ event: 'Started', data: { contentLength: 200 } })
      onEvent({ event: 'Progress', data: { chunkLength: 200 } })
      onEvent({ event: 'Finished' })
    })
    nativePlugins.macCheck.mockResolvedValue({ version: '1.0.60', downloadAndInstall })
    const dialog = await openAccountDialog()
    await userEvent.click(await within(dialog).findByRole('button', { name: 'Atualizar para a versão 1.0.60' }))
    await expect.poll(() => nativePlugins.relaunch.mock.calls.length).toBe(1)
    expect(downloadAndInstall).toHaveBeenCalled()
  })

  it('na web não mostra o botão, porque o PWA já se atualiza sozinho', async () => {
    const dialog = await openAccountDialog()
    expect(within(dialog).queryByRole('button', { name: /Procurar atualização|Atualizar para/ })).not.toBeInTheDocument()
  })
})
