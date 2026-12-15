import { NextRequest } from 'next/server'
import { describeDownloadPagePreview } from '@/lib/link-preview/describe-download-page-preview'
import { injectLinkPreview } from '@/lib/link-preview/inject-link-preview'
import { readAppIndexHtml } from '@/lib/link-preview/read-app-index-html'
import { respondWithHtml } from '@/lib/link-preview/respond-with-html'

export async function GET(request: NextRequest) {
  const indexHtml = await readAppIndexHtml()
  return respondWithHtml(injectLinkPreview(indexHtml, describeDownloadPagePreview(request.nextUrl.origin)))
}
