import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'
import { touchSetlist } from '@/lib/setlists/setlist-access'

type InviteContext = {
  params: Promise<{ token: string }>
}

const INVALID_INVITE_MESSAGE = 'Este convite não vale mais: peça um link novo para quem convidou'

async function findValidInvite(token: string) {
  const invite = await prisma.setlistInvite.findUnique({
    where: { token },
    include: { setlist: { include: { owner: { select: { artistName: true, username: true } } } } },
  })
  if (!invite || invite.revokedAt || invite.setlist.deletedAt) return null
  return invite
}

export async function GET(_request: NextRequest, { params }: InviteContext) {
  const invite = await findValidInvite((await params).token)
  if (!invite) return NextResponse.json({ error: INVALID_INVITE_MESSAGE }, { status: 404 })
  return NextResponse.json({
    setlistId: invite.setlistId,
    setlistName: invite.setlist.name,
    ownerName: invite.setlist.owner.artistName,
    ownerUsername: invite.setlist.owner.username,
    role: invite.role,
  })
}

export async function POST(request: NextRequest, { params }: InviteContext) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const invite = await findValidInvite((await params).token)
  if (!invite) return NextResponse.json({ error: INVALID_INVITE_MESSAGE }, { status: 404 })
  if (invite.setlist.ownerId === session.userId) return NextResponse.json({ setlistId: invite.setlistId })
  const membershipKey = { setlistId_userId: { setlistId: invite.setlistId, userId: session.userId } }
  const existing = await prisma.setlistMember.findUnique({ where: membershipKey })
  if (existing && !existing.removedAt) return NextResponse.json({ setlistId: invite.setlistId })
  await prisma.setlistMember.upsert({
    where: membershipKey,
    create: { setlistId: invite.setlistId, userId: session.userId, role: invite.role },
    update: { role: invite.role, removedAt: null, joinedAt: new Date() },
  })
  await touchSetlist(prisma, invite.setlistId)
  return NextResponse.json({ setlistId: invite.setlistId })
}
