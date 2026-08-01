import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const userId = getUserIdFromRequest(request)
  if (!userId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const lista = await prisma.lista.findUnique({ where: { id }, select: { userId: true } })
  if (!lista) return NextResponse.json({ error: 'Lista não encontrada' }, { status: 404 })
  if (lista.userId !== userId) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  const { cifraIds } = await request.json()
  if (!Array.isArray(cifraIds)) {
    return NextResponse.json({ error: 'cifraIds deve ser um array' }, { status: 400 })
  }

  await prisma.$transaction(
    cifraIds.map((cifraId: string, index: number) =>
      prisma.listaItem.updateMany({
        where: { listaId: id, cifraId },
        data: { position: index },
      })
    )
  )

  return NextResponse.json({ ok: true })
}
