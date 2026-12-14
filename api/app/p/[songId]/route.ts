import { NextRequest } from 'next/server'
import { AVATAR_VERSION_SELECT } from '@/lib/avatar-path'
import { describePublicSongPreview } from '@/lib/link-preview/describe-public-song-preview'
import { injectLinkPreview } from '@/lib/link-preview/inject-link-preview'
import { readAppIndexHtml } from '@/lib/link-preview/read-app-index-html'
import { prisma } from '@/lib/prisma'
import { PUBLIC_SONG_FILTER } from '@/lib/public-profile/public-song-filter'

type PublicSongPageContext = {
  params: Promise<{ songId: string }>
}

function respondWithHtml(html: string) {
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=300' } })
}

export async function GET(request: NextRequest, { params }: PublicSongPageContext) {
  const { songId } = await params
  const indexHtml = await readAppIndexHtml()
  const song = await prisma.librarySong.findFirst({
    where: { id: songId, ...PUBLIC_SONG_FILTER },
    select: { id: true, title: true, originalKey: true, content: true, user: { select: { artistName: true, username: true, ...AVATAR_VERSION_SELECT } } },
  })
  if (!song) return respondWithHtml(indexHtml)
  return respondWithHtml(injectLinkPreview(indexHtml, describePublicSongPreview(song, request.nextUrl.origin)))
}
