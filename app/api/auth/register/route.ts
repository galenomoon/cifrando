import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/password'
import { signToken } from '@/lib/jwt'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { email, password, username, artistName } = body

  if (!email || !password || !username || !artistName) {
    return NextResponse.json(
      { error: 'Todos os campos são obrigatórios' },
      { status: 400 }
    )
  }

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  })

  if (existingUser) {
    const field = existingUser.email === email ? 'email' : 'username'
    return NextResponse.json(
      { error: `${field} já está em uso` },
      { status: 409 }
    )
  }

  const hashedPassword = await hashPassword(password)
  const user = await prisma.user.create({
    data: { email, password: hashedPassword, username, artistName },
    select: { id: true, email: true, username: true, artistName: true, createdAt: true },
  })

  const token = signToken({ userId: user.id })

  const response = NextResponse.json({ user }, { status: 201 })
  response.cookies.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })

  return response
}
