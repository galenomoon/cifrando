import { isSongCollaboratorRole } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'
import { requireSongAuthor } from '@/lib/songs/require-song-author'
import { SONG_ROLE_ERROR } from '@/lib/songs/song-role-error'

type SongViewerContext = {
  params: Promise<{ songId: string; userId: string }>
}

async function authorizeAuthor(request: NextRequest, { params }: SongViewerContext): Promise<{ error: Response } | { songId: string; userId: string }> {
  const session = await authenticateRequest(request)
  if (!session) return { error: respondUnauthorized() }
  const { songId, userId } = await params
  const authorError = await requireSongAuthor(songId, session.userId)
  if (authorError) return { error: authorError }
  return { songId, userId }
}

export async function PATCH(request: NextRequest, context: SongViewerContext) {
  const authorization = await authorizeAuthor(request, context)
  if ('error' in authorization) return authorization.error
  const role = (await request.json().catch(() => ({}))).role
  if (!isSongCollaboratorRole(role)) return NextResponse.json({ error: SONG_ROLE_ERROR }, { status: 400 })
  await prisma.songViewer.updateMany({ where: { songId: authorization.songId, userId: authorization.userId, removedAt: null }, data: { role } })
  return NextResponse.json({ role })
}

export async function DELETE(request: NextRequest, context: SongViewerContext) {
  const authorization = await authorizeAuthor(request, context)
  if ('error' in authorization) return authorization.error
  await prisma.songViewer.updateMany({ where: { songId: authorization.songId, userId: authorization.userId, removedAt: null }, data: { removedAt: new Date() } })
  return new Response(null, { status: 204 })
}
