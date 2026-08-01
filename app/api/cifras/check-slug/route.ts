import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const slug = searchParams.get('slug')?.trim()
  const excludeId = searchParams.get('excludeId')

  if (!slug) {
    return NextResponse.json({ error: 'Slug obrigatório' }, { status: 400 })
  }

  const existing = await prisma.cifra.findFirst({
    where: {
      userId,
      slug,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  })

  return NextResponse.json({ available: !existing })
}
