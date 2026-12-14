import { randomBytes } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'
import { requireSetlistOwner } from '@/lib/setlists/require-setlist-owner'

type SetlistContext = {
  params: Promise<{ setlistId: string }>
}

async function authorizeOwner(request: NextRequest, { params }: SetlistContext): Promise<{ error: Response } | { setlistId: string }> {
  const session = await authenticateRequest(request)
  if (!session) return { error: respondUnauthorized() }
  const { setlistId } = await params
  const ownerError = await requireSetlistOwner(setlistId, session.userId)
  if (ownerError) return { error: ownerError }
  return { setlistId }
}

export async function POST(request: NextRequest, context: SetlistContext) {
  const authorization = await authorizeOwner(request, context)
  if ('error' in authorization) return authorization.error
  const setlist = await prisma.setlist.findUniqueOrThrow({ where: { id: authorization.setlistId }, select: { audienceToken: true } })
  if (setlist.audienceToken) return NextResponse.json({ token: setlist.audienceToken })
  const updated = await prisma.setlist.update({ where: { id: authorization.setlistId }, data: { audienceToken: randomBytes(16).toString('base64url') }, select: { audienceToken: true } })
  return NextResponse.json({ token: updated.audienceToken }, { status: 201 })
}

export async function DELETE(request: NextRequest, context: SetlistContext) {
  const authorization = await authorizeOwner(request, context)
  if ('error' in authorization) return authorization.error
  await prisma.setlist.update({ where: { id: authorization.setlistId }, data: { audienceToken: null } })
  return new Response(null, { status: 204 })
}
