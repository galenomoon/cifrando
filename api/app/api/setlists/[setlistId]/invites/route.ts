import { randomBytes } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'
import { MEMBER_ROLE_ERROR, memberRoleSchema } from '@/lib/setlists/member-roles'
import { requireSetlistOwner } from '@/lib/setlists/require-setlist-owner'

type SetlistContext = {
  params: Promise<{ setlistId: string }>
}

export async function POST(request: NextRequest, { params }: SetlistContext) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const { setlistId } = await params
  const ownerError = await requireSetlistOwner(setlistId, session.userId)
  if (ownerError) return ownerError
  const role = memberRoleSchema.safeParse((await request.json().catch(() => ({}))).role)
  if (!role.success) return NextResponse.json({ error: MEMBER_ROLE_ERROR }, { status: 400 })
  const existingInvite = await prisma.setlistInvite.findFirst({ where: { setlistId, role: role.data, revokedAt: null } })
  if (existingInvite) return NextResponse.json({ token: existingInvite.token, role: existingInvite.role })
  const invite = await prisma.setlistInvite.create({
    data: { token: randomBytes(16).toString('base64url'), setlistId, role: role.data, createdById: session.userId },
  })
  return NextResponse.json({ token: invite.token, role: invite.role }, { status: 201 })
}

export async function DELETE(request: NextRequest, { params }: SetlistContext) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const { setlistId } = await params
  const ownerError = await requireSetlistOwner(setlistId, session.userId)
  if (ownerError) return ownerError
  await prisma.setlistInvite.updateMany({ where: { setlistId, revokedAt: null }, data: { revokedAt: new Date() } })
  return new Response(null, { status: 204 })
}
