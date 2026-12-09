import { normalizeUsername } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { AVATAR_VERSION_SELECT, buildAvatarPath } from '@/lib/avatar-path'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'

const MAXIMUM_RESULTS = 6
const MINIMUM_QUERY_LENGTH = 2

export async function GET(request: NextRequest) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const query = normalizeUsername(request.nextUrl.searchParams.get('q') ?? '')
  if (query.length < MINIMUM_QUERY_LENGTH) return NextResponse.json({ users: [] })
  const users = await prisma.user.findMany({
    where: {
      id: { not: session.userId },
      OR: [{ username: { startsWith: query, mode: 'insensitive' } }, { artistName: { contains: query, mode: 'insensitive' } }],
    },
    select: { id: true, username: true, artistName: true, ...AVATAR_VERSION_SELECT },
    orderBy: { username: 'asc' },
    take: MAXIMUM_RESULTS,
  })
  return NextResponse.json({ users: users.map(user => ({ userId: user.id, username: user.username, artistName: user.artistName, avatarUrl: buildAvatarPath(user) })) })
}
