import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export const NATIVE_APP_ORIGINS = ['https://localhost', 'capacitor://localhost', 'tauri://localhost', 'http://tauri.localhost']

const CORS_HEADERS = {
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
  Vary: 'Origin',
}

function buildCorsHeaders(origin: string): Record<string, string> {
  if (!NATIVE_APP_ORIGINS.includes(origin)) return {}
  return { ...CORS_HEADERS, 'Access-Control-Allow-Origin': origin }
}

export function proxy(request: NextRequest) {
  const corsHeaders = buildCorsHeaders(request.headers.get('origin') ?? '')
  if (request.method === 'OPTIONS') return new NextResponse(null, { status: 204, headers: corsHeaders })
  const response = NextResponse.next()
  Object.entries(corsHeaders).forEach(([name, value]) => response.headers.set(name, value))
  return response
}

export const config = {
  matcher: '/api/:path*',
}
