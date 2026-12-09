import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { PUBLIC_USER_SELECT, toAccountUser } from '@/lib/public-user'
import { authenticateRequest } from '@/lib/session'

export async function GET(request: NextRequest) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const user = await prisma.user.findUnique({ where: { id: session.userId }, select: PUBLIC_USER_SELECT })
  if (!user) return respondUnauthorized()
  return NextResponse.json({ user: toAccountUser(user) })
}
