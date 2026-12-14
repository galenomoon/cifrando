import { NextRequest } from 'next/server'
import { GET as readPublicSong } from '@/app/api/public/songs/[songId]/route'
import { prisma } from '@/lib/prisma'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import { buildSong, registerUser, runSync } from '../support/sync-fixtures'

function requestPublicSong(songId: string) {
  return readPublicSong(new NextRequest(`http://localhost/api/public/songs/${songId}`), { params: Promise.resolve({ songId }) })
}

describeWithDatabase('músicas públicas', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('composição própria pública abre sem login, com autor', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { songs: [buildSong({ id: 'minha', origin: 'own', sourceUrl: null, content: 'G  C\nminha letra', visibility: 'public', mediaLinks: ['https://youtu.be/dQw4w9WgXcQ'] })] })
    const response = await requestPublicSong('minha')
    expect(response.status).toBe(200)
    expect((await response.json()).song).toMatchObject({ title: 'Aquarela', content: 'G  C\nminha letra', authorUsername: 'ana', mediaLinks: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'] })
  })

  it('versão de cifra do Cifra Club nunca fica pública, mesmo se o aparelho pedir', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { songs: [buildSong({ id: 'versao', origin: 'fork', sourceUrl: null, content: 'texto do cifra club', visibility: 'public' })] })
    expect((await prisma.librarySong.findUniqueOrThrow({ where: { id: 'versao' } })).visibility).toBe('private')
    expect((await requestPublicSong('versao')).status).toBe(404)
  })

  it('privada pede para entrar e apagada não existe', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { songs: [buildSong({ id: 'privada', origin: 'own', sourceUrl: null, visibility: 'private' })] })
    await runSync(token, null, { songs: [buildSong({ id: 'apagada', origin: 'own', sourceUrl: null, visibility: 'public' })] })
    await runSync(token, null, { deletions: [{ entity: 'song', id: 'apagada', deletedAt: 9000 }] })
    expect((await requestPublicSong('privada')).status).toBe(401)
    expect((await requestPublicSong('apagada')).status).toBe(404)
  })
})
