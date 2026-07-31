import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const body = await request.json()
  const { title, content, artist, key, capo, isPublic } = body

  if (!title || !content) {
    return NextResponse.json(
      { error: 'Título e conteúdo são obrigatórios' },
      { status: 400 }
    )
  }

  const cifra = await prisma.cifra.create({
    data: {
      title,
      content,
      artist: artist ?? null,
      key: key ?? null,
      capo: capo ?? 0,
      isPublic: isPublic ?? false,
      userId,
    },
  })

  return NextResponse.json({ cifra }, { status: 201 })
}
