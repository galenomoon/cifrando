import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'
import { MEMBER_ROLE_ERROR, memberRoleSchema } from '@/lib/setlists/member-roles'
import { requireSetlistOwner } from '@/lib/setlists/require-setlist-owner'
import { touchSetlist } from '@/lib/setlists/setlist-access'

type MemberContext = {
  params: Promise<{ setlistId: string; userId: string }>
}

const NOT_A_MEMBER_MESSAGE = 'Esta pessoa não faz parte do repertório'

export async function PATCH(request: NextRequest, { params }: MemberContext) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const { setlistId, userId } = await params
  const ownerError = await requireSetlistOwner(setlistId, session.userId)
  if (ownerError) return ownerError
  const role = memberRoleSchema.safeParse((await request.json().catch(() => ({}))).role)
  if (!role.success) return NextResponse.json({ error: MEMBER_ROLE_ERROR }, { status: 400 })
  const updated = await prisma.setlistMember.updateMany({ where: { setlistId, userId, removedAt: null }, data: { role: role.data } })
  if (updated.count === 0) return NextResponse.json({ error: NOT_A_MEMBER_MESSAGE }, { status: 404 })
  await touchSetlist(prisma, setlistId)
  return new Response(null, { status: 204 })
}

export async function DELETE(request: NextRequest, { params }: MemberContext) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const { setlistId, userId } = await params
  const isLeaving = userId === session.userId
  if (!isLeaving) {
    const ownerError = await requireSetlistOwner(setlistId, session.userId)
    if (ownerError) return ownerError
  }
  const removed = await prisma.setlistMember.updateMany({ where: { setlistId, userId, removedAt: null }, data: { removedAt: new Date() } })
  if (removed.count === 0) return NextResponse.json({ error: NOT_A_MEMBER_MESSAGE }, { status: 404 })
  await touchSetlist(prisma, setlistId)
  return new Response(null, { status: 204 })
}
