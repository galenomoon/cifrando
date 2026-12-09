import { validateAvatarImage } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { AVATAR_VERSION_SELECT, buildAvatarPath } from '@/lib/avatar-path'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'

export async function PUT(request: NextRequest) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const body = await request.json().catch(() => ({}))
  const image = Buffer.from(String(body.image ?? ''), 'base64')
  const error = validateAvatarImage(image)
  if (error) return NextResponse.json({ error }, { status: 400 })
  const user = await prisma.user.update({
    where: { id: session.userId },
    data: { avatar: { upsert: { create: { image }, update: { image } } } },
    select: { username: true, ...AVATAR_VERSION_SELECT },
  })
  return NextResponse.json({ avatarUrl: buildAvatarPath(user) })
}

export async function DELETE(request: NextRequest) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  await prisma.userAvatar.deleteMany({ where: { userId: session.userId } })
  return NextResponse.json({ avatarUrl: null })
}
