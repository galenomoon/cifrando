import { NextRequest, NextResponse } from 'next/server'
import { AVATAR_VERSION_SELECT, buildAvatarPath } from '@/lib/avatar-path'
import { prisma } from '@/lib/prisma'
import { PUBLIC_SONG_FILTER } from '@/lib/public-profile/public-song-filter'

type PublicSongContext = {
  params: Promise<{ songId: string }>
}

export async function GET(_request: NextRequest, { params }: PublicSongContext) {
  const { songId } = await params
  const song = await prisma.librarySong.findFirst({
    where: { id: songId, ...PUBLIC_SONG_FILTER },
    select: { id: true, title: true, artist: true, originalKey: true, content: true, mediaLinks: true, user: { select: { artistName: true, username: true, ...AVATAR_VERSION_SELECT } } },
  })
  if (!song) return NextResponse.json({ error: 'Esta música não existe ou não está pública' }, { status: 404 })
  return NextResponse.json({
    song: {
      id: song.id,
      title: song.title,
      artist: song.artist,
      originalKey: song.originalKey,
      content: song.content ?? '',
      mediaLinks: song.mediaLinks,
      authorName: song.user.artistName,
      authorUsername: song.user.username,
      authorAvatarUrl: buildAvatarPath(song.user),
    },
  })
}
