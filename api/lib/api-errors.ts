import { NextResponse } from 'next/server'

export function respondUnauthorized() {
  return NextResponse.json({ error: 'Sua sessão neste aparelho terminou: entre de novo para sincronizar' }, { status: 401 })
}

export function respondFieldErrors(fieldErrors: Record<string, string>, status = 400) {
  return NextResponse.json({ error: Object.values(fieldErrors)[0], fieldErrors }, { status })
}
