import { NextRequest } from 'next/server'
import { authenticateRequest, revokeSession } from '@/lib/session'

export async function POST(request: NextRequest) {
  const session = await authenticateRequest(request)
  if (session) await revokeSession(session.sessionId)
  return new Response(null, { status: 204 })
}
