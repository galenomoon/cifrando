import { describe, expect, it } from 'vitest'
import { buildPublicProfileLinks, describeProfileLinkPlatform, parseProfileLink, parseProfileLinkList } from './profile-links'

const SPOTIFY_ID = '4Z8W4fKeB5YxbusRsdQVPb'
const YOUTUBE_CHANNEL = 'UCabcdefghijklmnopqrstuv'

function readCanonicalUrl(input: string) {
  const result = parseProfileLink(input)
  if (result.error !== undefined) return result.error
  return buildPublicProfileLinks([result.link])[0].url
}

describe('parseProfileLink', () => {
  it.each([
    ['https://www.instagram.com/Galeno.Music/?igsh=abc', 'https://www.instagram.com/galeno.music'],
    ['instagram.com/galeno', 'https://www.instagram.com/galeno'],
    ['m.instagram.com/galeno', 'https://www.instagram.com/galeno'],
    ['https://www.tiktok.com/@Galeno?lang=pt', 'https://www.tiktok.com/@galeno'],
    ['https://youtube.com/@Galeno', 'https://www.youtube.com/@galeno'],
    [`https://www.youtube.com/channel/${YOUTUBE_CHANNEL}`, `https://www.youtube.com/channel/${YOUTUBE_CHANNEL}`],
    [`https://open.spotify.com/intl-pt/artist/${SPOTIFY_ID}?si=xyz`, `https://open.spotify.com/artist/${SPOTIFY_ID}`],
    [`https://open.spotify.com/artist/${SPOTIFY_ID}`, `https://open.spotify.com/artist/${SPOTIFY_ID}`],
    ['https://music.apple.com/br/artist/galeno/1442093245', 'https://music.apple.com/br/artist/1442093245'],
    ['https://music.apple.com/us/artist/1442093245', 'https://music.apple.com/us/artist/1442093245'],
    ['https://www.deezer.com/br/artist/123456', 'https://www.deezer.com/artist/123456'],
    ['https://deezer.com/artist/123456', 'https://www.deezer.com/artist/123456'],
    ['https://soundcloud.com/Galeno-Music', 'https://soundcloud.com/galeno-music'],
    ['https://galeno.bandcamp.com/album/primeiro', 'https://galeno.bandcamp.com'],
  ])('reconstrói %s como %s', (input, expected) => {
    expect(readCanonicalUrl(input)).toBe(expected)
  })

  it.each([
    ['https://instagram.com.malicioso.io/galeno', 'Esse link não é de nenhuma plataforma aceita (Instagram, TikTok, YouTube, Spotify, Apple Music, Deezer, SoundCloud, Bandcamp)'],
    ['https://malicioso.io/instagram.com/galeno', 'Esse link não é de nenhuma plataforma aceita (Instagram, TikTok, YouTube, Spotify, Apple Music, Deezer, SoundCloud, Bandcamp)'],
    ['https://instagram.com@malicioso.io/galeno', 'Links com usuário ou senha embutidos não são aceitos'],
    ['https://www.instagram.com:8443/galeno', 'Links com porta no endereço não são aceitos: cole o link normal do perfil'],
    ['javascript:alert(1)//instagram.com/galeno', 'O link precisa começar com https://'],
    ['ftp://instagram.com/galeno', 'O link precisa começar com https://'],
    ['http://www.instagram.com/galeno', 'O link precisa começar com https://'],
    ['https://www.tiktok.com/', 'Esse link do TikTok não aponta para um perfil: cole o link do perfil, como https://www.tiktok.com/@seunome'],
    ['https://open.spotify.com/artist', 'Esse link do Spotify não aponta para um perfil: cole o link do perfil, como https://open.spotify.com/artist/…'],
    ['https://www.deezer.com/artist', 'Esse link do Deezer não aponta para um perfil: cole o link do perfil, como https://www.deezer.com/br/artist/123456'],
    ['https://music.apple.com/br/artist', 'Esse link do Apple Music não aponta para um perfil: cole o link do perfil, como https://music.apple.com/br/artist/seunome/123456'],
    ['galeno', 'Isso não parece um link: cole o endereço completo do perfil (ex.: https://www.instagram.com/seunome)'],
    ['https://exa mple.com', 'Isso não parece um link: cole o endereço completo do perfil (ex.: https://www.instagram.com/seunome)'],
    ['   ', 'Cole o link do seu perfil para adicionar'],
    ['https://www.instagram.com/p/Cxyz/', 'Esse link do Instagram não aponta para um perfil: cole o link do perfil, como https://www.instagram.com/seunome'],
    ['https://www.instagram.com/gale%20no', 'Esse link do Instagram não aponta para um perfil: cole o link do perfil, como https://www.instagram.com/seunome'],
    ['https://www.instagram.com/', 'Esse link do Instagram não aponta para um perfil: cole o link do perfil, como https://www.instagram.com/seunome'],
    ['https://www.tiktok.com/galeno', 'Esse link do TikTok não aponta para um perfil: cole o link do perfil, como https://www.tiktok.com/@seunome'],
    ['https://www.tiktok.com/@galeno/video/1', 'Esse link do TikTok não aponta para um perfil: cole o link do perfil, como https://www.tiktok.com/@seunome'],
    ['https://www.youtube.com/watch?v=abc', 'Esse link do YouTube não aponta para um perfil: cole o link do perfil, como https://www.youtube.com/@seunome'],
    ['https://www.youtube.com/channel/abc', 'Esse link do YouTube não aponta para um perfil: cole o link do perfil, como https://www.youtube.com/@seunome'],
    [`https://open.spotify.com/track/${SPOTIFY_ID}`, 'Esse link do Spotify não aponta para um perfil: cole o link do perfil, como https://open.spotify.com/artist/…'],
    [`https://open.spotify.com/artist/${SPOTIFY_ID}/extra`, 'Esse link do Spotify não aponta para um perfil: cole o link do perfil, como https://open.spotify.com/artist/…'],
    ['https://open.spotify.com/', 'Esse link do Spotify não aponta para um perfil: cole o link do perfil, como https://open.spotify.com/artist/…'],
    ['https://music.apple.com/br/album/x/1', 'Esse link do Apple Music não aponta para um perfil: cole o link do perfil, como https://music.apple.com/br/artist/seunome/123456'],
    ['https://music.apple.com/br/artist/a/b/1', 'Esse link do Apple Music não aponta para um perfil: cole o link do perfil, como https://music.apple.com/br/artist/seunome/123456'],
    ['https://music.apple.com/', 'Esse link do Apple Music não aponta para um perfil: cole o link do perfil, como https://music.apple.com/br/artist/seunome/123456'],
    ['https://www.deezer.com/br/track/1', 'Esse link do Deezer não aponta para um perfil: cole o link do perfil, como https://www.deezer.com/br/artist/123456'],
    ['https://www.deezer.com/', 'Esse link do Deezer não aponta para um perfil: cole o link do perfil, como https://www.deezer.com/br/artist/123456'],
    ['https://soundcloud.com/discover', 'Esse link do SoundCloud não aponta para um perfil: cole o link do perfil, como https://soundcloud.com/seunome'],
    ['https://soundcloud.com/galeno/faixa', 'Esse link do SoundCloud não aponta para um perfil: cole o link do perfil, como https://soundcloud.com/seunome'],
    ['https://daily.bandcamp.com', 'Esse link do Bandcamp não aponta para um perfil: cole o link do perfil, como https://seunome.bandcamp.com'],
    ['https://a.b.bandcamp.com', 'Esse link do Bandcamp não aponta para um perfil: cole o link do perfil, como https://seunome.bandcamp.com'],
  ])('recusa %s explicando o motivo', (input, expected) => {
    expect(parseProfileLink(input)).toEqual({ error: expected })
  })
})

describe('parseProfileLinkList', () => {
  it('aceita um link por plataforma', () => {
    expect(parseProfileLinkList(['instagram.com/galeno', 'soundcloud.com/galeno']).links).toHaveLength(2)
  })

  it('recusa duas do mesmo lugar', () => {
    expect(parseProfileLinkList(['instagram.com/galeno', 'instagram.com/outro'])).toEqual({ error: 'Você colocou dois links do Instagram: deixe só um' })
  })

  it('devolve o primeiro erro', () => {
    expect(parseProfileLinkList(['instagram.com/galeno', 'malicioso.io']).error).toMatch(/nenhuma plataforma aceita/)
  })
})

describe('buildPublicProfileLinks', () => {
  it('ordena pela ordem das plataformas e ignora plataforma desconhecida', () => {
    const links = buildPublicProfileLinks([
      { platform: 'soundcloud', identifier: 'galeno' },
      { platform: 'orkut', identifier: 'galeno' },
      { platform: 'instagram', identifier: 'galeno' },
    ])
    expect(links.map(link => link.platform)).toEqual(['instagram', 'soundcloud'])
  })

  it('dá nome a cada plataforma', () => {
    expect(describeProfileLinkPlatform('apple-music')).toBe('Apple Music')
  })
})
