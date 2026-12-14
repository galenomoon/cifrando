import { NextRequest } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'
import { requireSongAuthor } from '@/lib/songs/require-song-author'

type SongViewerContext = {
  params: Promise<{ songId: string; userId: string }>
}

export async function DELETE(request: NextRequest, { params }: SongViewerContext) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const { songId, userId } = await params
  const authorError = await requireSongAuthor(songId, session.userId)
  if (authorError) return authorError
  await prisma.songViewer.deleteMany({ where: { songId, userId } })
  return new Response(null, { status: 204 })
}
