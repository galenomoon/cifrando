import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/jwt'

export async function GET(request: NextRequest) {
  const token = request.cookies.get('token')?.value

  if (!token) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const payload = verifyToken(token)

  if (!payload) {
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
  }

  const [cifras, savedCifras] = await Promise.all([
    prisma.cifra.findMany({
      where: { userId: payload.userId },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.savedCifra.findMany({
      where: { userId: payload.userId },
      include: {
        cifra: {
          select: {
            id: true, title: true, artist: true, key: true, capo: true,
            content: true, isPublic: true, userId: true, createdAt: true,
            updatedAt: true,
            user: { select: { username: true, artistName: true } },
          },
        },
      },
      orderBy: { savedAt: 'desc' },
    }),
  ])

  return NextResponse.json({ cifras, savedCifras })
}
