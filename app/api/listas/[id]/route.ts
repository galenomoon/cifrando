import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const userId = getUserIdFromRequest(request)
  if (!userId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const lista = await prisma.lista.findUnique({
    where: { id },
    include: {
      items: {
        orderBy: { position: 'asc' },
        include: {
          cifra: { select: { id: true, title: true, artist: true, key: true, capo: true, content: true, isPublic: true } },
        },
      },
    },
  })

  if (!lista) return NextResponse.json({ error: 'Lista não encontrada' }, { status: 404 })
  if (lista.userId !== userId) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  return NextResponse.json({ lista })
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const userId = getUserIdFromRequest(request)
  if (!userId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const lista = await prisma.lista.findUnique({ where: { id }, select: { userId: true } })
  if (!lista) return NextResponse.json({ error: 'Lista não encontrada' }, { status: 404 })
  if (lista.userId !== userId) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  const { name } = await request.json()
  if (!name?.trim()) return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })

  const updated = await prisma.lista.update({
    where: { id },
    data: { name: name.trim() },
    select: { id: true, name: true },
  })

  return NextResponse.json({ lista: updated })
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const userId = getUserIdFromRequest(request)
  if (!userId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const lista = await prisma.lista.findUnique({ where: { id }, select: { userId: true } })
  if (!lista) return NextResponse.json({ error: 'Lista não encontrada' }, { status: 404 })
  if (lista.userId !== userId) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  await prisma.lista.delete({ where: { id } })

  return new NextResponse(null, { status: 204 })
}
