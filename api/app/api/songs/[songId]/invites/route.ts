import { randomBytes } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'
import { requireSongAuthor } from '@/lib/songs/require-song-author'

type SongContext = {
  params: Promise<{ songId: string }>
}

async function authorizeAuthor(request: NextRequest, { params }: SongContext): Promise<{ error: Response } | { songId: string }> {
  const session = await authenticateRequest(request)
  if (!session) return { error: respondUnauthorized() }
  const { songId } = await params
  const authorError = await requireSongAuthor(songId, session.userId)
  if (authorError) return { error: authorError }
  return { songId }
}

export async function POST(request: NextRequest, context: SongContext) {
  const authorization = await authorizeAuthor(request, context)
  if ('error' in authorization) return authorization.error
  const { songId } = authorization
  const existingInvite = await prisma.songInvite.findFirst({ where: { songId, revokedAt: null } })
  if (existingInvite) return NextResponse.json({ token: existingInvite.token })
  const invite = await prisma.songInvite.create({ data: { token: randomBytes(16).toString('base64url'), songId } })
  return NextResponse.json({ token: invite.token }, { status: 201 })
}

export async function DELETE(request: NextRequest, context: SongContext) {
  const authorization = await authorizeAuthor(request, context)
  if ('error' in authorization) return authorization.error
  await prisma.songInvite.updateMany({ where: { songId: authorization.songId, revokedAt: null }, data: { revokedAt: new Date() } })
  return new Response(null, { status: 204 })
}
