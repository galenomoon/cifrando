import { NextRequest } from 'next/server'
import { GET as readYoutubeEmbed } from '@/app/embed/youtube/[videoId]/route'

function requestEmbed(videoId: string) {
  return readYoutubeEmbed(new NextRequest(`https://cifrando.app/embed/youtube/${videoId}`), { params: Promise.resolve({ videoId }) })
}

describe('player do YouTube servido pelo site', () => {
  it('embute o vídeo com a origem do site, para o YouTube aceitar tocar dentro do app', async () => {
    const response = await requestEmbed('dQw4w9WgXcQ')
    expect(response.headers.get('Content-Type')).toContain('text/html')
    const html = await response.text()
    expect(html).toContain('src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?playsinline=1&amp;origin=https%3A%2F%2Fcifrando.app"')
    expect(html).toContain('referrerpolicy="strict-origin-when-cross-origin"')
  })

  it('recusa um id de vídeo inválido', async () => {
    const response = await requestEmbed('curto')
    expect(response.status).toBe(404)
  })
})
