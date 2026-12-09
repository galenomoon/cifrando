import { buildPublicProfileLinks, normalizeUsername } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { AVATAR_VERSION_SELECT, buildAvatarPath } from '@/lib/avatar-path'
import { prisma } from '@/lib/prisma'
import { PUBLIC_SONG_FILTER } from '@/lib/public-profile/public-song-filter'

type PublicProfileContext = {
  params: Promise<{ username: string }>
}

export async function GET(_request: NextRequest, { params }: PublicProfileContext) {
  const { username } = await params
  const user = await prisma.user.findUnique({
    where: { username: normalizeUsername(username) },
    select: {
      username: true,
      artistName: true,
      ...AVATAR_VERSION_SELECT,
      profileLinks: { select: { platform: true, identifier: true } },
      librarySongs: { where: PUBLIC_SONG_FILTER, select: { id: true, title: true, artist: true, originalKey: true }, orderBy: { title: 'asc' } },
    },
  })
  if (!user) return NextResponse.json({ error: `Ninguém usa o nome de usuário @${normalizeUsername(username)}` }, { status: 404 })
  return NextResponse.json({ profile: { username: user.username, artistName: user.artistName, avatarUrl: buildAvatarPath(user), links: buildPublicProfileLinks(user.profileLinks), songs: user.librarySongs } })
}
