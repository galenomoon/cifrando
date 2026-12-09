import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../database/cifrando-database'
import { readSession, saveSession } from '../database/meta-repository'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'

const ANA = { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' }

function respondJson(body: unknown, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: async () => body })
}

function stubAccountApi(routes: Record<string, () => Promise<unknown>>) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      const route = Object.keys(routes).find(path => url.includes(path))
      if (route) return routes[route]()
      return respondJson({ cursor: 1, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], deletions: [] } })
    }),
  )
}

async function openAccountDialogFromRibbon() {
  await userEvent.click(screen.getAllByRole('button', { name: 'Entrar' })[0])
  return screen.findByRole('dialog', { name: 'Entre para sincronizar' })
}

describe('Conta', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('mostra a versão do app no rodapé da conta', async () => {
    renderAppAt('/')
    await userEvent.click((await screen.findAllByRole('button', { name: 'Entrar' }))[0])
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Cifrando dev · Web')).toBeInTheDocument()
  })

  it('explica o campo ao sair dele', async () => {
    renderAppAt('/')
    const dialog = await openAccountDialogFromRibbon()
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Criar conta' }))
    await userEvent.type(within(dialog).getByLabelText('Nome de usuário'), 'jo')
    await userEvent.tab()
    expect(await within(dialog).findByText('O nome de usuário precisa ter pelo menos 3 caracteres')).toBeInTheDocument()
  })

  it('entra, guarda a sessão e mostra a conta', async () => {
    stubAccountApi({ '/api/auth/login': () => respondJson({ token: 'token-ana', user: ANA }) })
    renderAppAt('/')
    const dialog = await openAccountDialogFromRibbon()
    await userEvent.type(within(dialog).getByLabelText('Email'), 'ana@exemplo.com')
    await userEvent.type(within(dialog).getByLabelText('Senha'), 'segredo123')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Conectado · sincronizando sua biblioteca')).toBeInTheDocument()
    expect(await readSession()).toEqual({ token: 'token-ana', user: ANA })
    expect(await screen.findAllByRole('button', { name: 'Conta de Ana Lima' })).not.toHaveLength(0)
  })

  it('mostra o erro de campo que o servidor devolve', async () => {
    stubAccountApi({
      '/api/auth/register': () => respondJson({ error: 'Este email já tem conta: use “Entrar” com ele', fieldErrors: { email: 'Este email já tem conta: use “Entrar” com ele' } }, 409),
    })
    renderAppAt('/')
    const dialog = await openAccountDialogFromRibbon()
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Criar conta' }))
    await userEvent.type(within(dialog).getByLabelText('Email'), 'ana@exemplo.com')
    await userEvent.type(within(dialog).getByLabelText('Nome de usuário'), 'ana')
    await userEvent.type(within(dialog).getByLabelText('Nome artístico'), 'Ana')
    await userEvent.type(within(dialog).getByLabelText('Senha'), 'segredo123')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Criar conta' }))
    expect(await within(dialog).findAllByText('Este email já tem conta: use “Entrar” com ele')).toHaveLength(1)
    expect(await readSession()).toBeNull()
  })

  it('avisa antes de sair com alterações que não subiram e apaga os dados ao confirmar', async () => {
    await seedShow()
    await saveSession({ token: 'token-ana', user: ANA })
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    renderAppAt('/')
    await userEvent.click((await screen.findAllByRole('button', { name: 'Conta de Ana Lima' }))[0])
    const dialog = await screen.findByRole('dialog', { name: 'Sua conta' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Sair deste aparelho' }))
    expect(await within(dialog).findByText(/sem enviar\. Se sair agora, elas se perdem\./)).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Sair mesmo assim' }))
    await expect.poll(readSession).toBeNull()
    expect(await database.songs.count()).toBe(0)
    expect(await database.setlists.count()).toBe(0)
  })
})
