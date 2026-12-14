import { NextRequest } from 'next/server'
import { GET as readPublicSongPage } from '@/app/p/[songId]/route'
import { prisma } from '@/lib/prisma'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import { buildSong, registerUser, runSync } from '../support/sync-fixtures'

vi.mock('@/lib/link-preview/read-app-index-html', () => ({
  readAppIndexHtml: async () => '<html><head><title>Cifrando</title></head><body><div id="root"></div></body></html>',
}))

async function requestPublicSongPage(songId: string) {
  const response = await readPublicSongPage(new NextRequest(`https://cifrando.app/p/${songId}`), { params: Promise.resolve({ songId }) })
  return { response, html: await response.text() }
}

describeWithDatabase('página de música pública com prévia do link', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('devolve o app com título, autor e trecho da letra para a prévia', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { songs: [buildSong({ id: 'minha', origin: 'own', sourceUrl: null, content: 'G  C\nminha letra', visibility: 'public' })] })
    const { response, html } = await requestPublicSongPage('minha')
    expect(response.headers.get('Content-Type')).toContain('text/html')
    expect(html).toContain('<meta property="og:title" content="Aquarela" />')
    expect(html).toContain('minha letra')
    expect(html).toContain('<meta property="og:image" content="https://cifrando.app/pwa-512x512.png" />')
    expect(html).toContain('<div id="root"></div>')
  })

  it('música privada devolve o app sem prévia', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { songs: [buildSong({ id: 'privada', origin: 'own', sourceUrl: null, visibility: 'private' })] })
    const { response, html } = await requestPublicSongPage('privada')
    expect(response.status).toBe(200)
    expect(html).not.toContain('og:title')
  })
})
