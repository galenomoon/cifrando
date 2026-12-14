import { parseMediaLink } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { buildYoutubeEmbedHtml } from '@/lib/link-preview/build-youtube-embed-html'

type YoutubeEmbedContext = {
  params: Promise<{ videoId: string }>
}

export async function GET(request: NextRequest, { params }: YoutubeEmbedContext) {
  const { videoId } = await params
  const result = parseMediaLink(`https://youtu.be/${videoId}`)
  if ('error' in result) return NextResponse.json({ error: 'Este vídeo do YouTube não existe ou o endereço está incompleto' }, { status: 404 })
  return new Response(buildYoutubeEmbedHtml(result.link.embedUrl, request.nextUrl.origin), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=86400' },
  })
}
