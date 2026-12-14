import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { SHAREABLE_SONG_FILTER } from '@/lib/public-profile/public-song-filter'
import { authenticateRequest } from '@/lib/session'

type SongInviteContext = {
  params: Promise<{ token: string }>
}

const INVALID_INVITE_MESSAGE = 'Este convite não vale mais: peça um link novo para quem convidou'

async function findValidInvite(token: string) {
  return prisma.songInvite.findFirst({
    where: { token, revokedAt: null, song: SHAREABLE_SONG_FILTER },
    select: { songId: true, song: { select: { title: true, userId: true, user: { select: { artistName: true, username: true } } } } },
  })
}

export async function GET(_request: NextRequest, { params }: SongInviteContext) {
  const invite = await findValidInvite((await params).token)
  if (!invite) return NextResponse.json({ error: INVALID_INVITE_MESSAGE }, { status: 404 })
  return NextResponse.json({ songId: invite.songId, songTitle: invite.song.title, authorName: invite.song.user.artistName, authorUsername: invite.song.user.username })
}

export async function POST(request: NextRequest, { params }: SongInviteContext) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const invite = await findValidInvite((await params).token)
  if (!invite) return NextResponse.json({ error: INVALID_INVITE_MESSAGE }, { status: 404 })
  if (invite.song.userId !== session.userId) {
    await prisma.songViewer.upsert({ where: { songId_userId: { songId: invite.songId, userId: session.userId } }, create: { songId: invite.songId, userId: session.userId }, update: { removedAt: null } })
  }
  return NextResponse.json({ songId: invite.songId })
}
