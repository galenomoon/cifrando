import { tokenizeSearchQuery } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { searchPublicSongs } from '@/lib/public-profile/search-public-songs'

export async function GET(request: NextRequest) {
  const tokens = tokenizeSearchQuery(request.nextUrl.searchParams.get('q') ?? '')
  if (tokens.length === 0) return NextResponse.json({ songs: [] })
  return NextResponse.json({ songs: await searchPublicSongs(tokens) })
}
