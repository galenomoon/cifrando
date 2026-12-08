import { createHash, randomBytes } from 'node:crypto'
import type { NextRequest } from 'next/server'
import { prisma } from './prisma'

export const SESSION_LIFETIME_MS = 365 * 24 * 60 * 60 * 1000
const SESSION_REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000
const USER_AGENT_MAX_LENGTH = 200

export type AuthenticatedSession = {
  userId: string
  sessionId: string
}

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function readBearerToken(request: NextRequest) {
  const match = (request.headers.get('authorization') ?? '').match(/^Bearer (.+)$/)
  return match?.[1] ?? null
}

export async function createSession(userId: string, userAgent: string) {
  const token = randomBytes(32).toString('base64url')
  await prisma.session.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      userAgent: userAgent.slice(0, USER_AGENT_MAX_LENGTH),
      expiresAt: new Date(Date.now() + SESSION_LIFETIME_MS),
    },
  })
  return token
}

export async function authenticateRequest(request: NextRequest): Promise<AuthenticatedSession | null> {
  const token = readBearerToken(request)
  if (!token) return null
  const session = await prisma.session.findUnique({ where: { tokenHash: hashToken(token) } })
  if (!session) return null
  const now = Date.now()
  if (session.expiresAt.getTime() <= now) {
    await prisma.session.delete({ where: { id: session.id } })
    return null
  }
  if (now - session.lastUsedAt.getTime() > SESSION_REFRESH_INTERVAL_MS) {
    await prisma.session.update({
      where: { id: session.id },
      data: { lastUsedAt: new Date(now), expiresAt: new Date(now + SESSION_LIFETIME_MS) },
    })
  }
  return { userId: session.userId, sessionId: session.id }
}

export async function revokeSession(sessionId: string) {
  await prisma.session.deleteMany({ where: { id: sessionId } })
}
