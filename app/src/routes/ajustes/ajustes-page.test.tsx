import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readSession, saveSession } from '../../database/meta-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

const ANA = { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' }

function respondJson(body: unknown, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: async () => body })
}

function stubAccountApi(respondToAccount: (url: string, init: RequestInit) => Promise<unknown>) {
  const fetchMock = vi.fn((url: string, init: RequestInit = {}) => {
    if (url.includes('/api/account')) return respondToAccount(url, init)
    if (url.includes('/api/public/users/')) return respondJson({ profile: { username: 'ana', artistName: 'Ana Lima', avatarUrl: null, links: [], songs: [] } })
    return respondJson({ cursor: 1, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], deletions: [] } })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function readSentBody(fetchMock: ReturnType<typeof stubAccountApi>, path: string) {
  const [, init] = fetchMock.mock.calls.find(([url]) => url.endsWith(path))!
  return { method: init?.method, body: JSON.parse(String(init?.body)) }
}

describe('Ajustes', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('sem conta, pede para entrar e não mostra o Logic fora do app de Mac', async () => {
    renderAppAt('/ajustes')
    const account = await screen.findByRole('region', { name: 'Conta' })
    await userEvent.click(within(account).getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('dialog', { name: 'Entre para sincronizar' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Perfil' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Logic Pro' })).not.toBeInTheDocument()
  })

  it('salva nome artístico, usuário e email e atualiza a conta no aparelho', async () => {
    await saveSession({ token: 't', user: ANA })
    const fetchMock = stubAccountApi(() => respondJson({ user: { ...ANA, username: 'ana.lima', artistName: 'Ana L.' } }))
    renderAppAt('/ajustes')
    const profile = await screen.findByRole('region', { name: 'Perfil' })
    await userEvent.clear(within(profile).getByLabelText('Nome de usuário'))
    await userEvent.type(within(profile).getByLabelText('Nome de usuário'), 'ana.lima')
    await userEvent.clear(within(profile).getByLabelText('Nome artístico'))
    await userEvent.type(within(profile).getByLabelText('Nome artístico'), 'Ana L.')
    await userEvent.click(within(profile).getByRole('button', { name: 'Salvar perfil' }))
    await expect.poll(async () => (await readSession())?.user.username).toBe('ana.lima')
    expect((await readSession())?.user.artistName).toBe('Ana L.')
    expect(readSentBody(fetchMock, '/api/account')).toEqual({ method: 'PATCH', body: { artistName: 'Ana L.', username: 'ana.lima', email: ANA.email } })
  })

  it('mostra no campo o motivo que o servidor devolve', async () => {
    await saveSession({ token: 't', user: ANA })
    stubAccountApi(() => respondJson({ error: 'x', fieldErrors: { username: 'Este nome de usuário já existe: escolha outro' } }, 409))
    renderAppAt('/ajustes')
    const profile = await screen.findByRole('region', { name: 'Perfil' })
    await userEvent.click(within(profile).getByRole('button', { name: 'Salvar perfil' }))
    expect(await within(profile).findByText('Este nome de usuário já existe: escolha outro')).toBeInTheDocument()
  })

  it('troca a senha e limpa os campos', async () => {
    await saveSession({ token: 't', user: ANA })
    const fetchMock = stubAccountApi(() => Promise.resolve({ ok: true, status: 204, json: async () => ({}) }))
    renderAppAt('/ajustes')
    const password = await screen.findByRole('region', { name: 'Senha' })
    await userEvent.click(within(password).getByRole('button', { name: 'Trocar senha' }))
    expect(within(password).getByText('Informe a senha atual para confirmar que é você')).toBeInTheDocument()
    await userEvent.type(within(password).getByLabelText('Senha atual'), 'segredo123')
    await userEvent.type(within(password).getByLabelText('Nova senha'), 'novasenha1')
    await userEvent.click(within(password).getByRole('button', { name: 'Trocar senha' }))
    await waitFor(() => expect(within(password).getByLabelText('Senha atual')).toHaveValue(''))
    expect(readSentBody(fetchMock, '/api/account/password')).toEqual({ method: 'PUT', body: { currentPassword: 'segredo123', newPassword: 'novasenha1' } })
  })
})
