import { hasFieldErrors, normalizeEmail, validateLogin } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { respondFieldErrors } from '@/lib/api-errors'
import { comparePassword } from '@/lib/password'
import { prisma } from '@/lib/prisma'
import { PUBLIC_USER_SELECT, toAccountUser } from '@/lib/public-user'
import { createSession } from '@/lib/session'

const WRONG_CREDENTIALS_MESSAGE = 'Email ou senha não conferem. Confira e tente de novo.'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  const input = { email: String(body.email ?? ''), password: String(body.password ?? '') }
  const fieldErrors = validateLogin(input)
  if (hasFieldErrors(fieldErrors)) return respondFieldErrors(fieldErrors as Record<string, string>)

  const user = await prisma.user.findFirst({
    where: { email: { equals: normalizeEmail(input.email), mode: 'insensitive' } },
    select: { ...PUBLIC_USER_SELECT, password: true },
  })
  if (!user || !(await comparePassword(input.password, user.password))) {
    return NextResponse.json({ error: WRONG_CREDENTIALS_MESSAGE }, { status: 401 })
  }
  const token = await createSession(user.id, request.headers.get('user-agent') ?? '')
  return NextResponse.json({ token, user: toAccountUser(user) })
}
