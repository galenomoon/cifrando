import { describeSongExcerpt } from '@cifrando/core'
import { buildAvatarPath } from '@/lib/avatar-path'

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

export function describePublicSongPreview(song: PublicSongForPreview, origin: string) {
  const excerpt = describeSongExcerpt(song.content ?? '')
  const authorship = describeAuthorship(song)
  return {
    title: song.title,
    description: excerpt ? `${authorship} — ${excerpt}` : authorship,
    imageUrl: `${origin}${buildAvatarPath(song.user) ?? FALLBACK_IMAGE_PATH}`,
    pageUrl: `${origin}/p/${encodeURIComponent(song.id)}`,
  }
}
