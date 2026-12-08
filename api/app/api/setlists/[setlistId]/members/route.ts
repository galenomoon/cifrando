import { normalizeUsername } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'
import { MEMBER_ROLE_ERROR, memberRoleSchema } from '@/lib/setlists/member-roles'
import { requireSetlistOwner } from '@/lib/setlists/require-setlist-owner'
import { touchSetlist } from '@/lib/setlists/setlist-access'

type SetlistContext = {
  params: Promise<{ setlistId: string }>
}

export async function POST(request: NextRequest, { params }: SetlistContext) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const { setlistId } = await params
  const ownerError = await requireSetlistOwner(setlistId, session.userId)
  if (ownerError) return ownerError
  const body = await request.json().catch(() => ({}))
  const role = memberRoleSchema.safeParse(body.role)
  if (!role.success) return NextResponse.json({ error: MEMBER_ROLE_ERROR }, { status: 400 })
  const username = normalizeUsername(String(body.username ?? ''))
  const user = await prisma.user.findFirst({ where: { username: { equals: username, mode: 'insensitive' } }, select: { id: true } })
  if (!user) return NextResponse.json({ error: `Não existe ninguém com o usuário @${username}` }, { status: 404 })
  if (user.id === session.userId) return NextResponse.json({ error: 'Você já é o dono deste repertório' }, { status: 400 })
  await prisma.setlistMember.upsert({
    where: { setlistId_userId: { setlistId, userId: user.id } },
    create: { setlistId, userId: user.id, role: role.data },
    update: { role: role.data, removedAt: null },
  })
  await touchSetlist(prisma, setlistId)
  return NextResponse.json({ userId: user.id }, { status: 201 })
}
