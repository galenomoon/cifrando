import { NextRequest } from 'next/server'
import { GET as readPublicSongPage } from '@/app/p/[songId]/route'
import { GET as readPublicSong } from '@/app/api/public/songs/[songId]/route'
import { GET as previewSongInvite, POST as acceptSongInvite } from '@/app/api/song-invites/[token]/route'
import { DELETE as revokeSongInvites, POST as createSongInvite } from '@/app/api/songs/[songId]/invites/route'
import { DELETE as removeSongViewer } from '@/app/api/songs/[songId]/viewers/[userId]/route'
import { GET as listSongViewers, POST as addSongViewer } from '@/app/api/songs/[songId]/viewers/route'
import { prisma } from '@/lib/prisma'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import { buildAuthorizedRequest, buildJsonRequest } from '../support/requests'
import { buildSong, registerUser, runSync } from '../support/sync-fixtures'

vi.mock('@/lib/link-preview/read-app-index-html', () => ({ readAppIndexHtml: async () => '<html><head><title>Cifrando</title></head></html>' }))

const SONG_PATH = '/api/songs/minha'
const songParams = { params: Promise.resolve({ songId: 'minha' }) }

function openSong(token?: string) {
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {}
  return readPublicSong(new NextRequest('http://localhost/api/public/songs/minha', { headers }), songParams)
}

async function writeSong(token: string, visibility: 'private' | 'unlisted' | 'public') {
  await runSync(token, null, { songs: [buildSong({ id: 'minha', origin: 'own', sourceUrl: null, content: 'G  C\nletra', visibility, updatedAt: Date.now() })] })
}

async function setUpSharing() {
  const anaToken = await registerUser('ana')
  const brunoToken = await registerUser('bruno')
  const caioToken = await registerUser('caio')
  await writeSong(anaToken, 'private')
  return { anaToken, brunoToken, caioToken }
}

function inviteParams(token: string) {
  return { params: Promise.resolve({ token }) }
}

describeWithDatabase('compartilhar uma música', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('privada só abre para quem escreveu e para quem foi convidado por @', async () => {
    const { anaToken, brunoToken, caioToken } = await setUpSharing()
    expect((await openSong()).status).toBe(401)
    expect((await openSong(brunoToken)).status).toBe(404)
    expect((await openSong(anaToken)).status).toBe(200)
    expect((await addSongViewer(buildJsonRequest(`${SONG_PATH}/viewers`, { username: '@Bruno' }, anaToken), songParams)).status).toBe(201)
    expect((await openSong(brunoToken)).status).toBe(200)
    expect((await openSong(caioToken)).status).toBe(404)
    const viewers = await (await listSongViewers(buildAuthorizedRequest(`${SONG_PATH}/viewers`, anaToken), songParams)).json()
    expect(viewers).toEqual({ viewers: [{ userId: expect.any(String), username: 'bruno', artistName: 'bruno', avatarUrl: null, role: 'viewer' }] })
    const brunoId = viewers.viewers[0].userId
    await removeSongViewer(buildAuthorizedRequest(`${SONG_PATH}/viewers/${brunoId}`, anaToken, 'DELETE'), { params: Promise.resolve({ songId: 'minha', userId: brunoId }) })
    expect((await openSong(brunoToken)).status).toBe(404)
  })

  it('convite por @ explica quem não existe, a própria autora e quem não é dona', async () => {
    const { anaToken, brunoToken } = await setUpSharing()
    const inviteGhost = await addSongViewer(buildJsonRequest(`${SONG_PATH}/viewers`, { username: 'fantasma' }, anaToken), songParams)
    expect(await inviteGhost.json()).toEqual({ error: 'Não existe ninguém com o usuário @fantasma' })
    const inviteSelf = await addSongViewer(buildJsonRequest(`${SONG_PATH}/viewers`, { username: 'ana' }, anaToken), songParams)
    expect(await inviteSelf.json()).toEqual({ error: 'Você escreveu esta música: já pode ver sempre' })
    const notAuthor = await addSongViewer(buildJsonRequest(`${SONG_PATH}/viewers`, { username: 'ana' }, brunoToken), songParams)
    expect(notAuthor.status).toBe(403)
    const missing = await listSongViewers(buildAuthorizedRequest('/api/songs/outra/viewers', anaToken), { params: Promise.resolve({ songId: 'outra' }) })
    expect(await missing.json()).toEqual({ error: 'Esta música ainda não chegou ao servidor. Espere sincronizar e tente de novo.' })
    expect((await listSongViewers(new NextRequest('http://localhost/api/songs/minha/viewers'), songParams)).status).toBe(401)
    expect((await addSongViewer(new NextRequest('http://localhost/api/songs/minha/viewers', { method: 'POST' }), songParams)).status).toBe(401)
    expect((await removeSongViewer(new NextRequest('http://localhost/x', { method: 'DELETE' }), { params: Promise.resolve({ songId: 'minha', userId: 'x' }) })).status).toBe(401)
    expect((await removeSongViewer(buildAuthorizedRequest('/x', brunoToken, 'DELETE'), { params: Promise.resolve({ songId: 'minha', userId: 'x' }) })).status).toBe(403)
  })

  it('convite por link: quem entra passa a ver; link desativado deixa de valer', async () => {
    const { anaToken, brunoToken, caioToken } = await setUpSharing()
    const created = await createSongInvite(buildAuthorizedRequest(`${SONG_PATH}/invites`, anaToken, 'POST'), songParams)
    expect(created.status).toBe(201)
    const { token } = await created.json()
    expect(await (await createSongInvite(buildAuthorizedRequest(`${SONG_PATH}/invites`, anaToken, 'POST'), songParams)).json()).toEqual({ token })
    expect(await (await previewSongInvite(new NextRequest('http://localhost/x'), inviteParams(token))).json()).toEqual({ songId: 'minha', songTitle: 'Aquarela', authorName: 'ana', authorUsername: 'ana' })
    expect((await acceptSongInvite(new NextRequest('http://localhost/x', { method: 'POST' }), inviteParams(token))).status).toBe(401)
    expect(await (await acceptSongInvite(buildAuthorizedRequest('/x', brunoToken, 'POST'), inviteParams(token))).json()).toEqual({ songId: 'minha' })
    expect(await (await acceptSongInvite(buildAuthorizedRequest('/x', anaToken, 'POST'), inviteParams(token))).json()).toEqual({ songId: 'minha' })
    expect((await openSong(brunoToken)).status).toBe(200)
    expect((await revokeSongInvites(buildAuthorizedRequest(`${SONG_PATH}/invites`, anaToken, 'DELETE'), songParams)).status).toBe(204)
    expect((await previewSongInvite(new NextRequest('http://localhost/x'), inviteParams(token))).status).toBe(404)
    expect((await acceptSongInvite(buildAuthorizedRequest('/x', caioToken, 'POST'), inviteParams(token))).status).toBe(404)
    expect((await openSong(brunoToken)).status).toBe(200)
    expect((await createSongInvite(new NextRequest('http://localhost/x', { method: 'POST' }), songParams)).status).toBe(401)
    expect((await revokeSongInvites(buildAuthorizedRequest('/x', brunoToken, 'DELETE'), songParams)).status).toBe(403)
  })

  it('não listada abre para qualquer um com o link, mas não aparece na prévia de privada', async () => {
    const { anaToken } = await setUpSharing()
    expect(await (await readPublicSongPage(new NextRequest('https://cifrando.app/p/minha'), songParams)).text()).not.toContain('og:title')
    await writeSong(anaToken, 'unlisted')
    expect((await openSong()).status).toBe(200)
    expect(await (await readPublicSongPage(new NextRequest('https://cifrando.app/p/minha'), songParams)).text()).toContain('og:title')
  })
})
