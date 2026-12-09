export const PROFILE_LINK_PLATFORMS = ['instagram', 'tiktok', 'youtube', 'spotify', 'apple-music', 'deezer', 'soundcloud', 'bandcamp'] as const

export type ProfileLinkPlatform = (typeof PROFILE_LINK_PLATFORMS)[number]

export type ProfileLink = {
  platform: ProfileLinkPlatform
  identifier: string
}

export type PublicProfileLink = {
  platform: ProfileLinkPlatform
  url: string
}

export type ProfileLinkParseResult = { link: ProfileLink; error?: undefined } | { link?: undefined; error: string }

type PlatformRule = {
  label: string
  example: string
  matchesHost: (host: string) => boolean
  readIdentifier: (host: string, segments: string[]) => string | null
  buildUrl: (identifier: string) => string
}

const INSTAGRAM_HANDLE_RE = /^[a-z0-9._]{1,30}$/
const INSTAGRAM_RESERVED_PATHS = ['p', 'reel', 'reels', 'explore', 'stories', 'accounts', 'direct', 'tv']
const TIKTOK_HANDLE_RE = /^@([a-z0-9._]{2,24})$/
const YOUTUBE_HANDLE_RE = /^@[a-z0-9._-]{3,30}$/
const YOUTUBE_CHANNEL_ID_RE = /^UC[A-Za-z0-9_-]{22}$/
const SPOTIFY_ARTIST_ID_RE = /^[A-Za-z0-9]{22}$/
const SPOTIFY_LOCALE_RE = /^intl-[a-z]{2}(-[a-z]{2})?$/i
const COUNTRY_CODE_RE = /^[a-z]{2}$/
const NUMERIC_ID_RE = /^\d{1,15}$/
const SOUNDCLOUD_USER_RE = /^[a-z0-9_-]{2,40}$/
const SOUNDCLOUD_RESERVED_PATHS = ['discover', 'search', 'stream', 'you', 'upload', 'charts', 'pages', 'settings', 'messages', 'notifications']
const BANDCAMP_HOST_RE = /^([a-z0-9][a-z0-9-]{0,62})\.bandcamp\.com$/
const BANDCAMP_RESERVED_SUBDOMAINS = ['www', 'daily', 'blog', 'get', 'help']

function matchesOneOf(hosts: string[]) {
  return (host: string) => hosts.includes(host)
}

function readInstagramHandle(_host: string, segments: string[]) {
  if (segments.length !== 1) return null
  const handle = segments[0].toLowerCase()
  if (!INSTAGRAM_HANDLE_RE.test(handle) || INSTAGRAM_RESERVED_PATHS.includes(handle)) return null
  return handle
}

function readTiktokHandle(_host: string, segments: string[]) {
  if (segments.length !== 1) return null
  return segments[0].toLowerCase().match(TIKTOK_HANDLE_RE)?.[1] ?? null
}

function readYoutubeChannel(_host: string, segments: string[]) {
  if (segments.length === 1 && YOUTUBE_HANDLE_RE.test(segments[0].toLowerCase())) return segments[0].toLowerCase()
  if (segments.length === 2 && segments[0] === 'channel' && YOUTUBE_CHANNEL_ID_RE.test(segments[1])) return `channel/${segments[1]}`
  return null
}

function readSpotifyArtist(_host: string, segments: string[]) {
  const [kind, artistId, ...rest] = SPOTIFY_LOCALE_RE.test(segments[0] ?? '') ? segments.slice(1) : segments
  if (kind !== 'artist' || rest.length > 0 || !SPOTIFY_ARTIST_ID_RE.test(artistId ?? '')) return null
  return artistId
}

function readAppleMusicArtist(_host: string, segments: string[]) {
  const [countryCode, kind, ...rest] = segments
  const artistId = rest.at(-1) ?? ''
  if (!COUNTRY_CODE_RE.test(countryCode ?? '') || kind !== 'artist' || rest.length > 2 || !NUMERIC_ID_RE.test(artistId)) return null
  return `${countryCode}/${artistId}`
}

function readDeezerArtist(_host: string, segments: string[]) {
  const [kind, artistId, ...rest] = COUNTRY_CODE_RE.test(segments[0] ?? '') ? segments.slice(1) : segments
  if (kind !== 'artist' || rest.length > 0 || !NUMERIC_ID_RE.test(artistId ?? '')) return null
  return artistId
}

function readSoundcloudUser(_host: string, segments: string[]) {
  if (segments.length !== 1) return null
  const user = segments[0].toLowerCase()
  if (!SOUNDCLOUD_USER_RE.test(user) || SOUNDCLOUD_RESERVED_PATHS.includes(user)) return null
  return user
}

function readBandcampSubdomain(host: string) {
  const subdomain = host.match(BANDCAMP_HOST_RE)?.[1] ?? null
  if (!subdomain || BANDCAMP_RESERVED_SUBDOMAINS.includes(subdomain)) return null
  return subdomain
}

const PLATFORM_RULES: Record<ProfileLinkPlatform, PlatformRule> = {
  instagram: {
    label: 'Instagram',
    example: 'https://www.instagram.com/seunome',
    matchesHost: matchesOneOf(['instagram.com', 'www.instagram.com', 'm.instagram.com']),
    readIdentifier: readInstagramHandle,
    buildUrl: handle => `https://www.instagram.com/${handle}`,
  },
  tiktok: {
    label: 'TikTok',
    example: 'https://www.tiktok.com/@seunome',
    matchesHost: matchesOneOf(['tiktok.com', 'www.tiktok.com', 'm.tiktok.com']),
    readIdentifier: readTiktokHandle,
    buildUrl: handle => `https://www.tiktok.com/@${handle}`,
  },
  youtube: {
    label: 'YouTube',
    example: 'https://www.youtube.com/@seunome',
    matchesHost: matchesOneOf(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com']),
    readIdentifier: readYoutubeChannel,
    buildUrl: channel => `https://www.youtube.com/${channel}`,
  },
  spotify: {
    label: 'Spotify',
    example: 'https://open.spotify.com/artist/…',
    matchesHost: matchesOneOf(['open.spotify.com']),
    readIdentifier: readSpotifyArtist,
    buildUrl: artistId => `https://open.spotify.com/artist/${artistId}`,
  },
  'apple-music': {
    label: 'Apple Music',
    example: 'https://music.apple.com/br/artist/seunome/123456',
    matchesHost: matchesOneOf(['music.apple.com']),
    readIdentifier: readAppleMusicArtist,
    buildUrl: countryAndArtistId => {
      const [countryCode, artistId] = countryAndArtistId.split('/')
      return `https://music.apple.com/${countryCode}/artist/${artistId}`
    },
  },
  deezer: {
    label: 'Deezer',
    example: 'https://www.deezer.com/br/artist/123456',
    matchesHost: matchesOneOf(['deezer.com', 'www.deezer.com']),
    readIdentifier: readDeezerArtist,
    buildUrl: artistId => `https://www.deezer.com/artist/${artistId}`,
  },
  soundcloud: {
    label: 'SoundCloud',
    example: 'https://soundcloud.com/seunome',
    matchesHost: matchesOneOf(['soundcloud.com', 'www.soundcloud.com', 'm.soundcloud.com']),
    readIdentifier: readSoundcloudUser,
    buildUrl: user => `https://soundcloud.com/${user}`,
  },
  bandcamp: {
    label: 'Bandcamp',
    example: 'https://seunome.bandcamp.com',
    matchesHost: host => host.endsWith('.bandcamp.com'),
    readIdentifier: readBandcampSubdomain,
    buildUrl: subdomain => `https://${subdomain}.bandcamp.com`,
  },
}

const PLATFORM_LABELS = PROFILE_LINK_PLATFORMS.map(platform => PLATFORM_RULES[platform].label).join(', ')

function parseUrl(input: string) {
  const trimmedInput = input.trim()
  const hasProtocol = /^[a-z][a-z0-9+.-]*:/i.test(trimmedInput)
  try {
    return new URL(hasProtocol ? trimmedInput : `https://${trimmedInput}`)
  } catch {
    return null
  }
}

export function describeProfileLinkPlatform(platform: ProfileLinkPlatform) {
  return PLATFORM_RULES[platform].label
}

export function parseProfileLink(input: string): ProfileLinkParseResult {
  if (!input.trim()) return { error: 'Cole o link do seu perfil para adicionar' }
  const url = parseUrl(input)
  if (url && url.protocol !== 'https:') return { error: 'O link precisa começar com https://' }
  if (!url || !url.hostname.includes('.')) return { error: 'Isso não parece um link: cole o endereço completo do perfil (ex.: https://www.instagram.com/seunome)' }
  if (url.username || url.password) return { error: 'Links com usuário ou senha embutidos não são aceitos' }
  if (url.port) return { error: 'Links com porta no endereço não são aceitos: cole o link normal do perfil' }
  const platform = PROFILE_LINK_PLATFORMS.find(candidate => PLATFORM_RULES[candidate].matchesHost(url.hostname))
  if (!platform) return { error: `Esse link não é de nenhuma plataforma aceita (${PLATFORM_LABELS})` }
  const rule = PLATFORM_RULES[platform]
  const segments = url.pathname.split('/').filter(Boolean)
  const identifier = rule.readIdentifier(url.hostname, segments)
  if (!identifier) return { error: `Esse link do ${rule.label} não aponta para um perfil: cole o link do perfil, como ${rule.example}` }
  return { link: { platform, identifier } }
}

export function isProfileLinkPlatform(value: string): value is ProfileLinkPlatform {
  return (PROFILE_LINK_PLATFORMS as readonly string[]).includes(value)
}

type StoredProfileLink = {
  platform: string
  identifier: string
}

export function buildPublicProfileLinks(links: StoredProfileLink[]): PublicProfileLink[] {
  return links
    .filter((link): link is ProfileLink => isProfileLinkPlatform(link.platform))
    .sort((first, second) => PROFILE_LINK_PLATFORMS.indexOf(first.platform) - PROFILE_LINK_PLATFORMS.indexOf(second.platform))
    .map(link => ({ platform: link.platform, url: PLATFORM_RULES[link.platform].buildUrl(link.identifier) }))
}

export function parseProfileLinkList(inputs: string[]): { links: ProfileLink[]; error?: undefined } | { links?: undefined; error: string } {
  const links: ProfileLink[] = []
  for (const input of inputs) {
    const result = parseProfileLink(input)
    if (result.error !== undefined) return { error: result.error }
    if (links.some(link => link.platform === result.link.platform)) return { error: `Você colocou dois links do ${describeProfileLinkPlatform(result.link.platform)}: deixe só um` }
    links.push(result.link)
  }
  return { links }
}
