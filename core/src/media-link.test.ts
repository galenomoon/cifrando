import { describe, expect, it } from 'vitest'
import { listValidMediaLinks, parseMediaLink } from './media-link'

const VIDEO = { platform: 'youtube', mediaId: 'dQw4w9WgXcQ', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ' }

describe('parseMediaLink', () => {
  it('reconhece os jeitos comuns de link do YouTube', () => {
    for (const text of [
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10',
      ' https://youtu.be/dQw4w9WgXcQ ',
      'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://music.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtube.com/shorts/dQw4w9WgXcQ',
    ]) {
      expect(parseMediaLink(text)).toEqual({ link: VIDEO })
    }
  })

  it('reconhece música, álbum e playlist do Spotify, com ou sem idioma no caminho', () => {
    expect(parseMediaLink('https://open.spotify.com/intl-pt/track/4uLU6hMCjMI75M1A2tKUQC?si=abc')).toEqual({
      link: { platform: 'spotify', mediaId: '4uLU6hMCjMI75M1A2tKUQC', url: 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', embedUrl: 'https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC' },
    })
    expect(parseMediaLink('https://open.spotify.com/album/4uLU6hMCjMI75M1A2tKUQC')).toMatchObject({ link: { embedUrl: 'https://open.spotify.com/embed/album/4uLU6hMCjMI75M1A2tKUQC' } })
  })

  it('explica por que o link não serve', () => {
    expect(parseMediaLink('youtube')).toEqual({ error: 'Isso não é um link. Copie o endereço completo, começando com https://' })
    for (const text of ['https://vimeo.com/123', 'https://www.youtube.com/watch?v=curto', 'https://www.youtube.com/@canal', 'https://open.spotify.com/artist/4uLU6hMCjMI75M1A2tKUQC', 'https://open.spotify.com/track/x']) {
      expect(parseMediaLink(text)).toEqual({ error: 'Cole um link de vídeo do YouTube ou de música, álbum ou playlist do Spotify' })
    }
  })
})

describe('listValidMediaLinks', () => {
  it('fica só com os links válidos, sem repetir, até cinco', () => {
    const ids = ['aaaaaaaaaaa', 'bbbbbbbbbbb', 'ccccccccccc', 'ddddddddddd', 'eeeeeeeeeee', 'fffffffffff']
    const texts = ['lixo', 'https://youtu.be/aaaaaaaaaaa', ...ids.map(id => `https://www.youtube.com/watch?v=${id}`)]
    expect(listValidMediaLinks(texts).map(link => link.url)).toEqual(ids.slice(0, 5).map(id => `https://www.youtube.com/watch?v=${id}`))
  })
})
