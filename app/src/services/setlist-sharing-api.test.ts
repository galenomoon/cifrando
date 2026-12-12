import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveSession } from '../database/meta-repository'
import { resetDatabase } from '../test/reset-database'
import {
  acceptInvite,
  addMemberByUsername,
  buildInviteUrl,
  changeMemberRole,
  createInviteLink,
  previewInvite,
  removeMember,
  revokeInviteLinks,
  searchUsers,
} from './setlist-sharing-api'

function respondWith(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function readRequest(fetchMock: ReturnType<typeof vi.fn>) {
  const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
  return { url, method: init.method, body: init.body === undefined ? undefined : JSON.parse(String(init.body)), authorization: (init.headers as Record<string, string>).Authorization }
}

describe('API de compartilhamento de repertórios', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  describe('com conta', () => {
    beforeEach(() => saveSession({ token: 'tk', user: { id: 'ana', email: 'ana@x.com', username: 'ana', artistName: 'Ana' } }))

    it('cria link de convite com o nível escolhido', async () => {
      const fetchMock = respondWith(200, { token: 'abc' })
      expect(await createInviteLink('sarau', 'viewer')).toBe('abc')
      expect(readRequest(fetchMock)).toEqual({ url: expect.stringContaining('/api/setlists/sarau/invites'), method: 'POST', body: { role: 'viewer' }, authorization: 'Bearer tk' })
    })

    it('desativa os links antigos', async () => {
      const fetchMock = respondWith(200, {})
      await revokeInviteLinks('sarau')
      expect(readRequest(fetchMock)).toMatchObject({ url: expect.stringContaining('/api/setlists/sarau/invites'), method: 'DELETE', body: undefined })
    })

    it('adiciona, muda o nível e tira um membro', async () => {
      const fetchMock = respondWith(200, {})
      await addMemberByUsername('sarau', 'caio', 'editor')
      await changeMemberRole('sarau', 'caio', 'viewer')
      await removeMember('sarau', 'caio')
      const requests = fetchMock.mock.calls.map(([url, init]) => [url, init.method, init.body])
      expect(requests).toEqual([
        [expect.stringContaining('/api/setlists/sarau/members'), 'POST', JSON.stringify({ username: 'caio', role: 'editor' })],
        [expect.stringContaining('/api/setlists/sarau/members/caio'), 'PATCH', JSON.stringify({ role: 'viewer' })],
        [expect.stringContaining('/api/setlists/sarau/members/caio'), 'DELETE', undefined],
      ])
    })

    it('busca usuários escapando o termo', async () => {
      const users = [{ userId: 'caio', username: 'caio', artistName: 'Caio', avatarUrl: null }]
      const fetchMock = respondWith(200, { users })
      expect(await searchUsers('@ca io')).toEqual(users)
      expect(readRequest(fetchMock).url).toContain('/api/users/search?q=%40ca%20io')
    })

    it('aceita o convite e devolve o repertório', async () => {
      const fetchMock = respondWith(200, { setlistId: 'sarau' })
      expect(await acceptInvite('a/b')).toBe('sarau')
      expect(readRequest(fetchMock)).toMatchObject({ url: expect.stringContaining('/api/invites/a%2Fb'), method: 'POST' })
    })

    it('mostra o erro que o servidor explicou', async () => {
      respondWith(403, { error: 'Só o dono convida pessoas' })
      await expect(removeMember('sarau', 'caio')).rejects.toThrow('Só o dono convida pessoas')
    })

    it('usa uma mensagem genérica quando o servidor não explica', async () => {
      respondWith(500, {})
      await expect(revokeInviteLinks('sarau')).rejects.toThrow('Não deu para completar agora. Tente de novo em instantes.')
    })

    it('usa uma mensagem genérica quando a resposta de erro não é JSON', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => Promise.reject(new SyntaxError('html')) }))
      await expect(revokeInviteLinks('sarau')).rejects.toThrow('Não deu para completar agora. Tente de novo em instantes.')
    })
  })

  it('pede para entrar na conta antes de compartilhar', async () => {
    const fetchMock = respondWith(200, {})
    await expect(createInviteLink('sarau', 'editor')).rejects.toThrow('Entre na sua conta para compartilhar repertórios')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('a prévia do convite funciona sem conta', async () => {
    const preview = { setlistId: 'sarau', setlistName: 'Sarau', ownerName: 'Ana', ownerUsername: 'ana', role: 'editor' }
    respondWith(200, preview)
    expect(await previewInvite('abc')).toEqual(preview)
  })

  it('a prévia de convite inexistente volta vazia', async () => {
    respondWith(404, {})
    expect(await previewInvite('velho')).toBeNull()
  })

  it('a prévia avisa quando o servidor falha', async () => {
    respondWith(500, {})
    await expect(previewInvite('abc')).rejects.toThrow('Não deu para abrir o convite agora. Tente de novo em instantes.')
  })

  it('monta o link de convite no endereço do app', () => {
    expect(buildInviteUrl('abc')).toBe(`${window.location.origin}/convite/abc`)
  })
})
