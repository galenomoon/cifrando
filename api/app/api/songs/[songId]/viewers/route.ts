import { normalizeUsername } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { AVATAR_VERSION_SELECT, buildAvatarPath } from '@/lib/avatar-path'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'
import { requireSongAuthor } from '@/lib/songs/require-song-author'

type SongContext = {
  params: Promise<{ songId: string }>
}

export async function GET(request: NextRequest, { params }: SongContext) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const { songId } = await params
  const authorError = await requireSongAuthor(songId, session.userId)
  if (authorError) return authorError
  const viewers = await prisma.songViewer.findMany({
    where: { songId },
    select: { user: { select: { id: true, username: true, artistName: true, ...AVATAR_VERSION_SELECT } } },
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json({
    viewers: viewers.map(({ user }) => ({ userId: user.id, username: user.username, artistName: user.artistName, avatarUrl: buildAvatarPath(user) })),
  })
}

export async function POST(request: NextRequest, { params }: SongContext) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const { songId } = await params
  const authorError = await requireSongAuthor(songId, session.userId)
  if (authorError) return authorError
  const username = normalizeUsername(String((await request.json().catch(() => ({}))).username ?? ''))
  const user = await prisma.user.findFirst({ where: { username: { equals: username, mode: 'insensitive' } }, select: { id: true } })
  if (!user) return NextResponse.json({ error: `Não existe ninguém com o usuário @${username}` }, { status: 404 })
  if (user.id === session.userId) return NextResponse.json({ error: 'Você escreveu esta música: já pode ver sempre' }, { status: 400 })
  await prisma.songViewer.upsert({ where: { songId_userId: { songId, userId: user.id } }, create: { songId, userId: user.id }, update: {} })
  return NextResponse.json({ userId: user.id }, { status: 201 })
}
