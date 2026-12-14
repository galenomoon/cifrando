import { canOpenSharedSong, isSongVisibility } from '@cifrando/core'
import { AVATAR_VERSION_SELECT } from '../avatar-path'
import { prisma } from '../prisma'
import { SHAREABLE_SONG_FILTER } from '../public-profile/public-song-filter'

const SHARED_SONG_SELECT = {
  id: true,
  userId: true,
  title: true,
  artist: true,
  originalKey: true,
  content: true,
  mediaLinks: true,
  visibility: true,
  user: { select: { artistName: true, username: true, ...AVATAR_VERSION_SELECT } },
} as const

async function isInvitedViewer(songId: string, viewerUserId: string | null) {
  if (!viewerUserId) return false
  return (await prisma.songViewer.count({ where: { songId, userId: viewerUserId, removedAt: null } })) > 0
}

export async function lookUpSharedSong(songId: string, viewerUserId: string | null) {
  const song = await prisma.librarySong.findFirst({ where: { id: songId, ...SHAREABLE_SONG_FILTER }, select: SHARED_SONG_SELECT })
  if (!song) return { status: 'missing' } as const
  const visibility = isSongVisibility(song.visibility) ? song.visibility : 'private'
  const access = { visibility, isAuthor: song.userId === viewerUserId, isInvited: await isInvitedViewer(songId, viewerUserId) }
  if (canOpenSharedSong(access)) return { status: 'open', song } as const
  if (!viewerUserId) return { status: 'needs-account' } as const
  return { status: 'missing' } as const
}
