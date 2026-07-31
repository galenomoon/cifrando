import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/jwt'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isPublicCifraView = /^\/app\/[^/]+$/.test(pathname)

  if (isPublicCifraView) return NextResponse.next()

  const token = request.cookies.get('token')?.value
  const payload = token ? verifyToken(token) : null

  if (!payload) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/app/:path*'],
}
