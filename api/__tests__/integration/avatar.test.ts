import { NextRequest } from 'next/server'
import { DELETE as removeAvatar, PUT as uploadAvatar } from '@/app/api/account/avatar/route'
import { GET as readMe } from '@/app/api/auth/me/route'
import { GET as readPublicSong } from '@/app/api/public/songs/[songId]/route'
import { GET as searchPublicSongs } from '@/app/api/public/songs/route'
import { GET as readAvatar } from '@/app/api/public/users/[username]/avatar/route'
import { GET as searchUsers } from '@/app/api/public/users/route'
import { prisma } from '@/lib/prisma'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import { buildAuthorizedRequest, buildJsonRequest } from '../support/requests'
import { buildSong, registerUser, runSync } from '../support/sync-fixtures'

const JPEG_BYTES = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10])

function requestAvatar(username: string) {
  return readAvatar(new NextRequest(`http://localhost/api/public/users/${username}/avatar`), { params: Promise.resolve({ username }) })
}

function sendAvatar(token: string, image: string) {
  return uploadAvatar(buildJsonRequest('/api/account/avatar', { image }, token, 'PUT'))
}

describeWithDatabase('foto de perfil', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('salva a foto, mostra na busca e na conta, e serve a imagem sem login', async () => {
    const token = await registerUser('galeno')
    const response = await sendAvatar(token, JPEG_BYTES.toString('base64'))
    expect(response.status).toBe(200)
    const { avatarUrl } = await response.json()
    expect(avatarUrl).toMatch(/^\/api\/public\/users\/galeno\/avatar\?v=\d+$/)

    const searchResponse = await searchUsers(new NextRequest('http://localhost/api/public/users?q=galeno'))
    expect((await searchResponse.json()).users[0].avatarUrl).toBe(avatarUrl)
    expect((await (await readMe(buildAuthorizedRequest('/api/auth/me', token))).json()).user.avatarUrl).toBe(avatarUrl)

    const sync = await runSync(token, null)
    expect(sync.body.account).toEqual({ username: 'galeno', artistName: 'galeno', avatarUrl })

    const image = await requestAvatar('galeno')
    expect(image.headers.get('content-type')).toBe('image/jpeg')
    expect(Buffer.from(await image.arrayBuffer())).toEqual(JPEG_BYTES)
  })

  it('cifras públicas mostram a foto de quem postou', async () => {
    const token = await registerUser('galeno')
    await runSync(token, null, { songs: [buildSong({ id: 'tua-excecao', origin: 'own', sourceUrl: null, title: 'Tua Exceção', visibility: 'public' })] })
    const searchBeforePhoto = await searchPublicSongs(new NextRequest('http://localhost/api/public/songs?q=tua%20excecao'))
    expect((await searchBeforePhoto.json()).songs[0].authorAvatarUrl).toBeNull()

    const { avatarUrl } = await (await sendAvatar(token, JPEG_BYTES.toString('base64'))).json()
    const search = await searchPublicSongs(new NextRequest('http://localhost/api/public/songs?q=tua%20excecao'))
    expect((await search.json()).songs[0].authorAvatarUrl).toBe(avatarUrl)
    const song = await readPublicSong(new NextRequest('http://localhost/api/public/songs/tua-excecao'), { params: Promise.resolve({ songId: 'tua-excecao' }) })
    expect((await song.json()).song.authorAvatarUrl).toBe(avatarUrl)
  })

  it('recusa o que não é JPEG e explica por quê', async () => {
    const token = await registerUser('galeno')
    const response = await sendAvatar(token, Buffer.from('<svg/>').toString('base64'))
    expect(response.status).toBe(400)
    expect((await response.json()).error).toBe('A foto precisa chegar em JPEG: recorte de novo pelo app')
  })

  it('exige login para trocar a foto', async () => {
    expect((await uploadAvatar(buildJsonRequest('/api/account/avatar', { image: JPEG_BYTES.toString('base64') }, undefined, 'PUT'))).status).toBe(401)
  })

  it('remove a foto', async () => {
    const token = await registerUser('galeno')
    await sendAvatar(token, JPEG_BYTES.toString('base64'))
    expect(await (await removeAvatar(buildAuthorizedRequest('/api/account/avatar', token, 'DELETE'))).json()).toEqual({ avatarUrl: null })
    expect((await requestAvatar('galeno')).status).toBe(404)
  })
})
