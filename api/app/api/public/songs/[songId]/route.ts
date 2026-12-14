import { NextRequest, NextResponse } from 'next/server'
import { buildAvatarPath } from '@/lib/avatar-path'
import { authenticateRequest } from '@/lib/session'
import { lookUpSharedSong } from '@/lib/songs/look-up-shared-song'

type PublicSongContext = {
  params: Promise<{ songId: string }>
}

export async function GET(request: NextRequest, { params }: PublicSongContext) {
  const { songId } = await params
  const session = await authenticateRequest(request)
  const lookup = await lookUpSharedSong(songId, session?.userId ?? null)
  if (lookup.status === 'needs-account') return NextResponse.json({ error: 'Esta música é privada: entre com a conta que recebeu o convite' }, { status: 401 })
  if (lookup.status === 'missing') return NextResponse.json({ error: 'Esta música não existe ou não está compartilhada com você' }, { status: 404 })
  const { song } = lookup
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
