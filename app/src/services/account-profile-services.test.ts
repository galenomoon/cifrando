import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readSession, saveSession } from '../database/meta-repository'
import { resetDatabase } from '../test/reset-database'
import { AccountRequestError } from './account-request-error'
import { changeAccountPassword, updateAccountProfile } from './account-settings-api'
import { saveProfileLinks } from './profile-links-api'
import { removeProfilePhoto, uploadProfilePhoto } from './profile-photo-api'
import { fetchPublicProfile, searchPublicProfiles, searchPublicSongs } from './public-profile-api'

const GALENO = { id: 'galeno', email: 'galeno@exemplo.com', username: 'galeno', artistName: 'Galeno' }

function respondWith(status: number, body?: unknown) {
  const json = body === undefined ? () => Promise.reject(new SyntaxError('sem corpo')) : async () => body
  const fetchMock = vi.fn(async () => ({ ok: status < 400, status, json }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function readSentRequest(fetchMock: ReturnType<typeof respondWith>) {
  const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
  return { url, method: init.method, body: init.body ? JSON.parse(String(init.body)) : undefined }
}

const signal = new AbortController().signal

describe('APIs da conta', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  describe('sem sessão', () => {
    it('pede para entrar antes de mudar dados, links ou foto', async () => {
      const fetchMock = respondWith(200, {})
      await expect(updateAccountProfile({ artistName: 'G', username: 'galeno', email: 'g@x.com' })).rejects.toThrow(new AccountRequestError('Entre na sua conta para mudar seus dados'))
      await expect(saveProfileLinks([])).rejects.toThrow('Entre na sua conta para mudar os links do perfil')
      await expect(removeProfilePhoto()).rejects.toThrow('Entre na sua conta para mudar a foto de perfil')
      expect(fetchMock).not.toHaveBeenCalled()
    })
  })

  describe('com sessão', () => {
    beforeEach(() => saveSession({ token: 'token-galeno', user: GALENO }))

    it('salva o perfil e atualiza a sessão do aparelho', async () => {
      const fetchMock = respondWith(200, { user: { ...GALENO, artistName: 'Galeno Moon', username: 'moon' } })
      await updateAccountProfile({ artistName: 'Galeno Moon', username: 'moon', email: GALENO.email })
      expect(readSentRequest(fetchMock)).toMatchObject({ url: '/api/account', method: 'PATCH' })
      expect((await readSession())?.user).toMatchObject({ artistName: 'Galeno Moon', username: 'moon' })
    })

    it('troca a senha mesmo quando o servidor responde sem corpo', async () => {
      const fetchMock = respondWith(204)
      await changeAccountPassword({ currentPassword: 'antiga123', newPassword: 'nova12345' })
      expect(readSentRequest(fetchMock)).toEqual({ url: '/api/account/password', method: 'PUT', body: { currentPassword: 'antiga123', newPassword: 'nova12345' } })
    })

    it('repassa o motivo e os erros de campo que o servidor devolve', async () => {
      respondWith(409, { error: 'Esse nome de usuário já é de outra pessoa', fieldErrors: { username: 'Esse nome de usuário já é de outra pessoa' } })
      const failure = await updateAccountProfile({ artistName: 'G', username: 'ana', email: GALENO.email }).catch((error: unknown) => error)
      expect(failure).toBeInstanceOf(AccountRequestError)
      expect(failure).toMatchObject({ message: 'Esse nome de usuário já é de outra pessoa', fieldErrors: { username: 'Esse nome de usuário já é de outra pessoa' } })
    })

    it('explica a falha quando o servidor não diz o motivo', async () => {
      respondWith(500)
      await expect(changeAccountPassword({ currentPassword: 'antiga123', newPassword: 'nova12345' })).rejects.toThrow('Não deu para trocar a senha agora. Tente de novo em instantes.')
      await expect(saveProfileLinks([])).rejects.toThrow('Não deu para salvar os links agora. Tente de novo em instantes.')
      await expect(uploadProfilePhoto('/9j/')).rejects.toThrow('Não deu para salvar a foto agora. Tente de novo em instantes.')
    })

    it('repassa o motivo do servidor ao salvar links', async () => {
      respondWith(400, { error: 'Esse link não é de nenhuma plataforma aceita' })
      await expect(saveProfileLinks(['https://golpe.io'])).rejects.toThrow('Esse link não é de nenhuma plataforma aceita')
    })

    it('salva os links e devolve como o servidor os reconheceu', async () => {
      const links = [{ platform: 'instagram', url: 'https://www.instagram.com/galeno' }]
      const fetchMock = respondWith(200, { links })
      expect(await saveProfileLinks(['instagram.com/galeno'])).toEqual(links)
      expect(readSentRequest(fetchMock)).toEqual({ url: '/api/account/links', method: 'PUT', body: { links: ['instagram.com/galeno'] } })
    })

    it('envia e remove a foto, guardando o endereço novo na sessão', async () => {
      const upload = respondWith(200, { avatarUrl: '/api/public/users/galeno/avatar?v=2' })
      await uploadProfilePhoto('/9j/AAAA')
      expect(readSentRequest(upload)).toEqual({ url: '/api/account/avatar', method: 'PUT', body: { image: '/9j/AAAA' } })
      expect((await readSession())?.user.avatarUrl).toBe('/api/public/users/galeno/avatar?v=2')
      respondWith(200, {})
      await removeProfilePhoto()
      expect((await readSession())?.user.avatarUrl).toBeNull()
    })
  })
})

describe('API de perfis públicos', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('busca perfis e músicas públicas codificando o texto', async () => {
    const users = respondWith(200, { users: [{ username: 'ana' }] })
    expect(await searchPublicProfiles('ana lima', signal)).toEqual([{ username: 'ana' }])
    expect(readSentRequest(users).url).toBe('/api/public/users?q=ana%20lima')
    const songs = respondWith(200, { songs: [{ id: 'luar' }] })
    expect(await searchPublicSongs('luar & sol', signal)).toEqual([{ id: 'luar' }])
    expect(readSentRequest(songs).url).toBe('/api/public/songs?q=luar%20%26%20sol')
  })

  it('abre um perfil público e devolve nada quando ele não existe', async () => {
    respondWith(200, { profile: { username: 'ana' } })
    expect(await fetchPublicProfile('ana')).toEqual({ username: 'ana' })
    respondWith(404)
    expect(await fetchPublicProfile('ninguem')).toBeNull()
  })

  it('explica o erro do servidor com o código', async () => {
    respondWith(503)
    await expect(searchPublicProfiles('ana', signal)).rejects.toThrow('O servidor respondeu com erro 503')
    await expect(searchPublicSongs('ana', signal)).rejects.toThrow('O servidor respondeu com erro 503')
    await expect(fetchPublicProfile('ana')).rejects.toThrow('O servidor respondeu com erro 503')
  })
})
