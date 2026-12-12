import { hasFieldErrors, validatePasswordChange } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { respondFieldErrors, respondUnauthorized } from '@/lib/api-errors'
import { comparePassword, hashPassword } from '@/lib/password'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/session'

export async function PUT(request: NextRequest) {
  const session = await authenticateRequest(request)
  if (!session) return respondUnauthorized()
  const body = await request.json().catch(() => ({}))
  const input = { currentPassword: String(body.currentPassword ?? ''), newPassword: String(body.newPassword ?? '') }
  const fieldErrors = validatePasswordChange(input)
  if (hasFieldErrors(fieldErrors)) return respondFieldErrors(fieldErrors as Record<string, string>)

  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.userId }, select: { password: true } })
  if (!(await comparePassword(input.currentPassword, user.password))) {
    return respondFieldErrors({ currentPassword: 'A senha atual não confere: confira e tente de novo' }, 403)
  }
  await prisma.$transaction([
    prisma.user.update({ where: { id: session.userId }, data: { password: await hashPassword(input.newPassword) } }),
    prisma.session.deleteMany({ where: { userId: session.userId, NOT: { id: session.sessionId } } }),
  ])
  return new NextResponse(null, { status: 204 })
}
