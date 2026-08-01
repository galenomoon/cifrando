import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string; cifraId: string }> }

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id, cifraId } = await context.params
  const userId = getUserIdFromRequest(request)
  if (!userId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const lista = await prisma.lista.findUnique({ where: { id }, select: { userId: true } })
  if (!lista) return NextResponse.json({ error: 'Lista não encontrada' }, { status: 404 })
  if (lista.userId !== userId) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  await prisma.listaItem.deleteMany({ where: { listaId: id, cifraId } })

  return new NextResponse(null, { status: 204 })
}
