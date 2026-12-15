import { describeSongExcerpt } from '@cifrando/core'
import { buildAvatarPath } from '@/lib/avatar-path'
import type { LinkPreview } from './inject-link-preview'

const FALLBACK_IMAGE_PATH = '/pwa-512x512.png'

type PublicSongForPreview = {
  id: string
  title: string
  originalKey: string
  content: string | null
  user: { artistName: string; username: string; avatar: { updatedAt: Date } | null }
}

function describeAuthorship({ originalKey, user }: PublicSongForPreview) {
  if (!originalKey) return `por ${user.artistName}`
  return `por ${user.artistName} · Tom ${originalKey}`
}

export function describePublicSongPreview(song: PublicSongForPreview, origin: string): LinkPreview {
  const excerpt = describeSongExcerpt(song.content ?? '')
  const authorship = describeAuthorship(song)
  return {
    documentTitle: `${song.title} · Cifrando`,
    title: song.title,
    description: excerpt ? `${authorship} — ${excerpt}` : authorship,
    pageUrl: `${origin}/p/${encodeURIComponent(song.id)}`,
    contentType: 'music.song',
    image: { url: `${origin}${buildAvatarPath(song.user) ?? FALLBACK_IMAGE_PATH}`, alt: `Foto de ${song.user.artistName}`, size: null },
    structuredData: null,
  }
}
