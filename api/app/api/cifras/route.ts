import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'cifra'
}

async function resolveUniqueSlug(base: string, userId: string, excludeId?: string): Promise<string> {
  let candidate = base
  let attempt = 0
  while (true) {
    const existing = await prisma.cifra.findFirst({
      where: {
        userId,
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    })
    if (!existing) return candidate
    attempt++
    candidate = `${base}-${attempt}`
  }
}

export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const body = await request.json()
  const { title, content, artist, key, capo, isPublic, slug } = body

  if (!title || !content) {
    return NextResponse.json(
      { error: 'Título e conteúdo são obrigatórios' },
      { status: 400 }
    )
  }

  const baseSlug = slug?.trim() ? slug.trim() : slugifyTitle(title)
  const uniqueSlug = await resolveUniqueSlug(baseSlug, userId)

  const cifra = await prisma.cifra.create({
    data: {
      title,
      content,
      slug: uniqueSlug,
      artist: artist ?? null,
      key: key ?? null,
      capo: capo ?? 0,
      isPublic: isPublic ?? false,
      userId,
    },
  })

  return NextResponse.json({ cifra }, { status: 201 })
}
