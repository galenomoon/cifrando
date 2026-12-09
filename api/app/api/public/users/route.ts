import { normalizeUsername } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { AVATAR_VERSION_SELECT, buildAvatarPath } from '@/lib/avatar-path'
import { prisma } from '@/lib/prisma'
import { PUBLIC_SONG_FILTER } from '@/lib/public-profile/public-song-filter'

const MAXIMUM_RESULTS = 8
const MINIMUM_QUERY_LENGTH = 2

export async function GET(request: NextRequest) {
  const query = normalizeUsername(request.nextUrl.searchParams.get('q') ?? '')
  if (query.length < MINIMUM_QUERY_LENGTH) return NextResponse.json({ users: [] })
  const users = await prisma.user.findMany({
    where: { OR: [{ username: { startsWith: query, mode: 'insensitive' } }, { artistName: { contains: query, mode: 'insensitive' } }] },
    select: { username: true, artistName: true, ...AVATAR_VERSION_SELECT, _count: { select: { librarySongs: { where: PUBLIC_SONG_FILTER } } } },
    orderBy: { username: 'asc' },
    take: MAXIMUM_RESULTS,
  })
  return NextResponse.json({
    users: users.map(user => ({ username: user.username, artistName: user.artistName, avatarUrl: buildAvatarPath(user), publicSongCount: user._count.librarySongs })),
  })
}
