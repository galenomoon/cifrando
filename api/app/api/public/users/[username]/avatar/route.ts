import { AVATAR_CONTENT_TYPE, normalizeUsername } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

type AvatarContext = {
  params: Promise<{ username: string }>
}

export async function GET(_request: NextRequest, { params }: AvatarContext) {
  const { username } = await params
  const avatar = await prisma.userAvatar.findFirst({ where: { user: { username: normalizeUsername(username) } }, select: { image: true } })
  if (!avatar) return NextResponse.json({ error: `@${normalizeUsername(username)} não tem foto de perfil` }, { status: 404 })
  return new NextResponse(new Uint8Array(avatar.image), {
    headers: {
      'Content-Type': AVATAR_CONTENT_TYPE,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
