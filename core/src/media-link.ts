export type MediaPlatform = 'youtube' | 'spotify'

export type MediaLink = {
  platform: MediaPlatform
  mediaId: string
  url: string
  embedUrl: string
}

export type MediaLinkParseResult = { link: MediaLink } | { error: string }

export const MAXIMUM_MEDIA_LINKS = 5

const YOUTUBE_ID_RE = /^[\w-]{11}$/
const YOUTUBE_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com']
const SPOTIFY_PATH_RE = /^\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]{22})/
const UNSUPPORTED_LINK_ERROR = 'Cole um link de vídeo do YouTube ou de música, álbum ou playlist do Spotify'

function readUrl(text: string) {
  try {
    return new URL(text.trim())
  } catch {
    return null
  }
}

function readYoutubeVideoId(url: URL) {
  if (url.hostname === 'youtu.be') return url.pathname.slice(1)
  if (!YOUTUBE_HOSTS.includes(url.hostname)) return null
  if (url.pathname === '/watch') return url.searchParams.get('v')
  return url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1] ?? null
}

function buildYoutubeLink(url: URL): MediaLink | null {
  const videoId = readYoutubeVideoId(url)
  if (!videoId || !YOUTUBE_ID_RE.test(videoId)) return null
  return { platform: 'youtube', mediaId: videoId, url: `https://www.youtube.com/watch?v=${videoId}`, embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}` }
}

function buildSpotifyLink(url: URL): MediaLink | null {
  if (url.hostname !== 'open.spotify.com') return null
  const match = url.pathname.match(SPOTIFY_PATH_RE)
  if (!match) return null
  const [, kind, itemId] = match
  return { platform: 'spotify', mediaId: itemId, url: `https://open.spotify.com/${kind}/${itemId}`, embedUrl: `https://open.spotify.com/embed/${kind}/${itemId}` }
}

export function parseMediaLink(text: string): MediaLinkParseResult {
  const url = readUrl(text)
  if (!url) return { error: 'Isso não é um link. Copie o endereço completo, começando com https://' }
  const link = buildYoutubeLink(url) ?? buildSpotifyLink(url)
  if (!link) return { error: UNSUPPORTED_LINK_ERROR }
  return { link }
}

export function listValidMediaLinks(texts: string[]): MediaLink[] {
  const links = texts.flatMap(text => {
    const result = parseMediaLink(text)
    return 'link' in result ? [result.link] : []
  })
  const uniqueLinks = [...new Map(links.map(link => [link.url, link])).values()]
  return uniqueLinks.slice(0, MAXIMUM_MEDIA_LINKS)
}
