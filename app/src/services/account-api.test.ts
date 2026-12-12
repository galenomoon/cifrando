import { createEmptySyncChanges } from '@cifrando/core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { loginAccount, logoutAccount, postSync, registerAccount } from './account-api'
import { AccountRequestError } from './account-request-error'

const USER = { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana' }

function respondWith(status: number, readBody: () => Promise<unknown>) {
  const fetchMock = vi.fn().mockResolvedValue({ ok: status < 400, status, json: readBody })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('API de conta', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('cadastro devolve a sessão', async () => {
    respondWith(201, async () => ({ token: 'token-ana', user: USER }))
    expect(await registerAccount({ email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana', password: 'segredo123' })).toEqual({ token: 'token-ana', user: USER })
  })

  it('erro do servidor traz a mensagem e os campos que falharam', async () => {
    respondWith(400, async () => ({ error: 'E-mail já cadastrado', fieldErrors: { email: 'Já existe uma conta com este e-mail' } }))
    const failure = await loginAccount({ email: 'ana@exemplo.com', password: 'x' }).catch((error: unknown) => error)
    expect(failure).toBeInstanceOf(AccountRequestError)
    expect(failure).toMatchObject({ message: 'E-mail já cadastrado', fieldErrors: { email: 'Já existe uma conta com este e-mail' } })
  })

  it('resposta sem JSON usa a mensagem padrão', async () => {
    respondWith(500, async () => Promise.reject(new SyntaxError('não é json')))
    await expect(loginAccount({ email: 'ana@exemplo.com', password: 'x' })).rejects.toThrow('Não deu para entrar agora. Tente de novo em instantes.')
  })

  it('sair sem internet não quebra', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(logoutAccount('token-ana')).resolves.toBeUndefined()
  })

  it('sync recusado diz o código do erro', async () => {
    respondWith(500, async () => ({}))
    await expect(postSync('token-ana', { cursor: null, changes: createEmptySyncChanges() })).rejects.toThrow('O servidor recusou o sync com erro 500')
  })
})
