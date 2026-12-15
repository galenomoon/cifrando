import { NextRequest } from 'next/server'
import { describePublicSongPreview } from '@/lib/link-preview/describe-public-song-preview'
import { injectLinkPreview } from '@/lib/link-preview/inject-link-preview'
import { readAppIndexHtml } from '@/lib/link-preview/read-app-index-html'
import { respondWithHtml } from '@/lib/link-preview/respond-with-html'
import { lookUpSharedSong } from '@/lib/songs/look-up-shared-song'

type PublicSongPageContext = {
  params: Promise<{ songId: string }>
}

export async function GET(request: NextRequest, { params }: PublicSongPageContext) {
  const { songId } = await params
  const indexHtml = await readAppIndexHtml()
  const lookup = await lookUpSharedSong(songId, null)
  if (lookup.status !== 'open') return respondWithHtml(indexHtml)
  return respondWithHtml(injectLinkPreview(indexHtml, describePublicSongPreview(lookup.song, request.nextUrl.origin)))
}
