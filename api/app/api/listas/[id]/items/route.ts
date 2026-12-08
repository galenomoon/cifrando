import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export async function POST(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const userId = getUserIdFromRequest(request)
  if (!userId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const lista = await prisma.lista.findUnique({ where: { id }, select: { userId: true } })
  if (!lista) return NextResponse.json({ error: 'Lista não encontrada' }, { status: 404 })
  if (lista.userId !== userId) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  const { cifraId } = await request.json()
  if (!cifraId) return NextResponse.json({ error: 'cifraId é obrigatório' }, { status: 400 })

  const maxResult = await prisma.listaItem.aggregate({
    where: { listaId: id },
    _max: { position: true },
  })
  const nextPosition = (maxResult._max.position ?? -1) + 1

  const item = await prisma.listaItem.create({
    data: { listaId: id, cifraId, position: nextPosition },
    include: {
      cifra: { select: { id: true, title: true, artist: true, key: true, isPublic: true } },
    },
  })

  return NextResponse.json({ item }, { status: 201 })
}
