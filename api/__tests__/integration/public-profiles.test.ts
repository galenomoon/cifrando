import { NextRequest } from 'next/server'
import { GET as searchSongs } from '@/app/api/public/songs/route'
import { GET as searchUsers } from '@/app/api/public/users/route'
import { GET as readProfile } from '@/app/api/public/users/[username]/route'
import { prisma } from '@/lib/prisma'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import { buildSong, registerUser, runSync } from '../support/sync-fixtures'

const TUA_EXCECAO_CONTENT = 'G  D\nEu sei que você sabe tudo de mim'

async function requestJson(response: Promise<Response>) {
  return (await response).json()
}

function requestSongSearch(query: string) {
  return requestJson(searchSongs(new NextRequest(`http://localhost/api/public/songs?q=${encodeURIComponent(query)}`)))
}

function requestUserSearch(query: string) {
  return requestJson(searchUsers(new NextRequest(`http://localhost/api/public/users?q=${encodeURIComponent(query)}`)))
}

function requestProfile(username: string) {
  return readProfile(new NextRequest(`http://localhost/api/public/users/${username}`), { params: Promise.resolve({ username }) })
}

async function publishSong(username: string, overrides: Parameters<typeof buildSong>[0]) {
  const token = await registerUser(username)
  await runSync(token, null, { songs: [buildSong({ origin: 'own', sourceUrl: null, visibility: 'public', ...overrides })] })
}

describeWithDatabase('perfis e cifras públicas', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('acha a versão de cada autor pelo título, mesmo com erro de digitação, e separa pelo autor', async () => {
    await publishSong('galeno', { id: 'do-galeno', title: 'Tua Exceção', artist: 'Galeno', content: TUA_EXCECAO_CONTENT })
    await publishSong('marina', { id: 'da-marina', title: 'Tua Exceção', artist: 'Marina', content: TUA_EXCECAO_CONTENT })

    const allVersions = await requestSongSearch('Tua Excessão')
    expect(allVersions.songs.map((song: { id: string }) => song.id).sort()).toEqual(['da-marina', 'do-galeno'])

    for (const query of ['Tua Excessão GVLENO', 'tua exceçsdao galeno']) {
      const onlyGaleno = await requestSongSearch(query)
      expect(onlyGaleno.songs).toEqual([expect.objectContaining({ id: 'do-galeno', authorUsername: 'galeno', title: 'Tua Exceção' })])
    }
  })

  it('acha pelo trecho da letra', async () => {
    await publishSong('galeno', { id: 'do-galeno', title: 'Tua Exceção', content: TUA_EXCECAO_CONTENT })
    expect((await requestSongSearch('sabe tudo de mim')).songs).toHaveLength(1)
    expect((await requestSongSearch('aquarela marinheiro')).songs).toHaveLength(0)
  })

  it('nunca mostra privadas nem versões do Cifra Club', async () => {
    await publishSong('galeno', { id: 'privada', title: 'Tua Exceção', visibility: 'private' })
    const token = await registerUser('ana')
    await runSync(token, null, { songs: [buildSong({ id: 'versao', origin: 'fork', sourceUrl: null, title: 'Tua Exceção', visibility: 'public' })] })
    expect((await requestSongSearch('tua excecao')).songs).toEqual([])
  })

  it('busca pessoas pelo nome ou @, sem login, com quantas cifras públicas têm', async () => {
    await publishSong('galeno', { id: 'do-galeno' })
    await registerUser('marina')
    expect((await requestUserSearch('@gal')).users).toEqual([{ username: 'galeno', artistName: 'galeno', avatarUrl: null, publicSongCount: 1 }])
    expect((await requestUserSearch('mari')).users).toEqual([{ username: 'marina', artistName: 'marina', avatarUrl: null, publicSongCount: 0 }])
  })

  it('perfil mostra só as composições públicas', async () => {
    const token = await registerUser('galeno')
    await runSync(token, null, {
      songs: [
        buildSong({ id: 'publica', origin: 'own', sourceUrl: null, title: 'Tua Exceção', visibility: 'public' }),
        buildSong({ id: 'rascunho', origin: 'own', sourceUrl: null, title: 'Rascunho', visibility: 'private' }),
      ],
    })
    const response = await requestProfile('@Galeno')
    expect(response.status).toBe(200)
    expect((await response.json()).profile).toEqual({ username: 'galeno', artistName: 'galeno', avatarUrl: null, links: [], songs: [{ id: 'publica', title: 'Tua Exceção', artist: 'Toquinho', originalKey: 'G' }] })
    expect((await requestProfile('ninguem')).status).toBe(404)
  })
})
