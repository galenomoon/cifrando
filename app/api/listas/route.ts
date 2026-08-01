import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  if (!userId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const cifraId = request.nextUrl.searchParams.get('cifraId')

  if (cifraId) {
    const listas = await prisma.lista.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        name: true,
        _count: { select: { items: true } },
        items: { where: { cifraId }, select: { id: true } },
      },
    })
    const result = listas.map(lista => ({
      id: lista.id,
      name: lista.name,
      _count: lista._count,
      containsCifra: lista.items.length > 0,
    }))
    return NextResponse.json({ listas: result })
  }

  const listas = await prisma.lista.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, _count: { select: { items: true } } },
  })

  return NextResponse.json({ listas })
}

export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  if (!userId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const { name } = await request.json()
  if (!name?.trim()) return NextResponse.json({ error: 'Nome é obrigatório' }, { status: 400 })

  const lista = await prisma.lista.create({
    data: { name: name.trim(), userId },
    select: { id: true, name: true, _count: { select: { items: true } } },
  })

  return NextResponse.json({ lista }, { status: 201 })
}
