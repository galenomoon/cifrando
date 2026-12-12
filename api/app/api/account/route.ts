import { hasFieldErrors, normalizeEmail, normalizeUsername, validateAccountProfile } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { TAKEN_USERNAME_MESSAGE, findTakenAccountFields } from '@/lib/account-uniqueness'
import { respondFieldErrors, respondUnauthorized } from '@/lib/api-errors'
import { prisma } from '@/lib/prisma'
import { PUBLIC_USER_SELECT, toAccountUser } from '@/lib/public-user'
import { authenticateRequest } from '@/lib/session'

export async function PATCH(request: NextRequest) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const body = await request.json().catch(() => ({}))
  const input = { email: String(body.email ?? ''), username: String(body.username ?? ''), artistName: String(body.artistName ?? '') }
  const fieldErrors = validateAccountProfile(input)
  if (hasFieldErrors(fieldErrors)) return respondFieldErrors(fieldErrors as Record<string, string>)

  const email = normalizeEmail(input.email)
  const username = normalizeUsername(input.username)
  const { isEmailTaken, isUsernameTaken } = await findTakenAccountFields({ email, username }, session.userId)
  if (isEmailTaken) return respondFieldErrors({ email: 'Este email já é de outra conta: use um email só seu' }, 409)
  if (isUsernameTaken) return respondFieldErrors({ username: TAKEN_USERNAME_MESSAGE }, 409)

  const user = await prisma.user.update({
    where: { id: session.userId },
    data: { email, username, artistName: input.artistName.trim() },
    select: PUBLIC_USER_SELECT,
  })
  return NextResponse.json({ user: toAccountUser(user) })
}
