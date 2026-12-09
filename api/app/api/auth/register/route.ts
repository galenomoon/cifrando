import { hasFieldErrors, normalizeEmail, normalizeUsername, validateRegistration } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { respondFieldErrors } from '@/lib/api-errors'
import { hashPassword } from '@/lib/password'
import { prisma } from '@/lib/prisma'
import { PUBLIC_USER_SELECT, toAccountUser } from '@/lib/public-user'
import { createSession } from '@/lib/session'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  const input = {
    email: String(body.email ?? ''),
    username: String(body.username ?? ''),
    artistName: String(body.artistName ?? ''),
    password: String(body.password ?? ''),
  }
  const fieldErrors = validateRegistration(input)
  if (hasFieldErrors(fieldErrors)) return respondFieldErrors(fieldErrors as Record<string, string>)

  const email = normalizeEmail(input.email)
  const username = normalizeUsername(input.username)
  const [emailOwner, usernameOwner] = await Promise.all([
    prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } }, select: { id: true } }),
    prisma.user.findFirst({ where: { username: { equals: username, mode: 'insensitive' } }, select: { id: true } }),
  ])
  if (emailOwner) return respondFieldErrors({ email: 'Este email já tem conta: use “Entrar” com ele' }, 409)
  if (usernameOwner) return respondFieldErrors({ username: 'Este nome de usuário já existe: escolha outro' }, 409)

  const user = await prisma.user.create({
    data: { email, username, artistName: input.artistName.trim(), password: await hashPassword(input.password) },
    select: PUBLIC_USER_SELECT,
  })
  const token = await createSession(user.id, request.headers.get('user-agent') ?? '')
  return NextResponse.json({ token, user: toAccountUser(user) }, { status: 201 })
}
