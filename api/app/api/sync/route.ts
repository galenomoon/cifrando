import { NextRequest, NextResponse } from 'next/server'
import { respondUnauthorized } from '@/lib/api-errors'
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
  const changes = await collectSyncChanges(session.userId, parsedRequest.data.cursor)
  return NextResponse.json({ cursor: nextCursor, changes })
}
