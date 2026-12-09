import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
import { AVATAR_VERSION_SELECT, buildAvatarPath } from '@/lib/avatar-path'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'
import { applySyncChanges } from '@/lib/sync/apply-sync-changes'
import { collectSyncChanges } from '@/lib/sync/collect-sync-changes'
import { syncRequestSchema } from '@/lib/sync/sync-request-schema'

export async function POST(request: NextRequest) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const parsedRequest = syncRequestSchema.safeParse(await request.json().catch(() => null))
  if (!parsedRequest.success) {
    return NextResponse.json({ error: 'O aparelho enviou dados de sincronização num formato inesperado. Atualize o app.' }, { status: 400 })
  }
  await applySyncChanges(session.userId, parsedRequest.data.changes)
  const nextCursor = Date.now()
  const [changes, user] = await Promise.all([
    collectSyncChanges(session.userId, parsedRequest.data.cursor),
    prisma.user.findUniqueOrThrow({ where: { id: session.userId }, select: { username: true, artistName: true, ...AVATAR_VERSION_SELECT } }),
  ])
  const account = { username: user.username, artistName: user.artistName, avatarUrl: buildAvatarPath(user) }
  return NextResponse.json({ cursor: nextCursor, changes, account })
}
