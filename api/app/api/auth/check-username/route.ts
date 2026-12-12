import { normalizeUsername, validateRegistration } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { TAKEN_USERNAME_MESSAGE } from '@/lib/account-uniqueness'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const username = normalizeUsername(request.nextUrl.searchParams.get('username') ?? '')
  const formatError = validateRegistration({ email: 'x@x.co', username, artistName: 'x', password: 'xxxxxxxx' }).username
  if (formatError) return NextResponse.json({ available: false, reason: formatError })
  const existing = await prisma.user.findFirst({ where: { username: { equals: username, mode: 'insensitive' } }, select: { id: true } })
  if (existing) return NextResponse.json({ available: false, reason: TAKEN_USERNAME_MESSAGE })
  return NextResponse.json({ available: true })
}
