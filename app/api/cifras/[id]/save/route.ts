import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export async function POST(request: NextRequest, context: RouteContext) {
  const { id: cifraId } = await context.params
  const userId = getUserIdFromRequest(request)

  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const cifra = await prisma.cifra.findUnique({ where: { id: cifraId } })

  if (!cifra) {
    return NextResponse.json({ error: 'Cifra não encontrada' }, { status: 404 })
  }

  if (!cifra.isPublic && cifra.userId !== userId) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  }

  const existing = await prisma.savedCifra.findUnique({
    where: { userId_cifraId: { userId, cifraId } },
  })

  if (existing) {
    return NextResponse.json({ error: 'Cifra já salva' }, { status: 409 })
  }

  const savedCifra = await prisma.savedCifra.create({
    data: { userId, cifraId, transposeOffset: 0, capo: 0 },
  })

  return NextResponse.json({ savedCifra }, { status: 201 })
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id: cifraId } = await context.params
  const userId = getUserIdFromRequest(request)

  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const existing = await prisma.savedCifra.findUnique({
    where: { userId_cifraId: { userId, cifraId } },
  })

  if (!existing) {
    return NextResponse.json({ error: 'Cifra salva não encontrada' }, { status: 404 })
  }

  const body = await request.json()
  const { transposeOffset, capo } = body

  const savedCifra = await prisma.savedCifra.update({
    where: { userId_cifraId: { userId, cifraId } },
    data: {
      ...(transposeOffset !== undefined && { transposeOffset }),
      ...(capo !== undefined && { capo }),
    },
  })

  return NextResponse.json({ savedCifra })
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id: cifraId } = await context.params
  const userId = getUserIdFromRequest(request)

  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const existing = await prisma.savedCifra.findUnique({
    where: { userId_cifraId: { userId, cifraId } },
  })

  if (!existing) {
    return NextResponse.json({ error: 'Cifra salva não encontrada' }, { status: 404 })
  }

  await prisma.savedCifra.delete({
    where: { userId_cifraId: { userId, cifraId } },
  })

  return new NextResponse(null, { status: 204 })
}
