import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const userId = getUserIdFromRequest(request)

  const cifra = await prisma.cifra.findUnique({ where: { id } })

  if (!cifra) {
    return NextResponse.json({ error: 'Cifra não encontrada' }, { status: 404 })
  }

  if (!cifra.isPublic && cifra.userId !== userId) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  }

  return NextResponse.json({ cifra })
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const userId = getUserIdFromRequest(request)

  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const cifra = await prisma.cifra.findUnique({ where: { id } })

  if (!cifra) {
    return NextResponse.json({ error: 'Cifra não encontrada' }, { status: 404 })
  }

  if (cifra.userId !== userId) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  }

  const body = await request.json()
  const { title, content, artist, key, capo, isPublic, slug } = body

  const updatedCifra = await prisma.cifra.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(content !== undefined && { content }),
      ...(artist !== undefined && { artist }),
      ...(key !== undefined && { key }),
      ...(capo !== undefined && { capo }),
      ...(isPublic !== undefined && { isPublic }),
      ...(slug !== undefined && { slug: slug?.trim() || null }),
    },
  })

  return NextResponse.json({ cifra: updatedCifra })
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const userId = getUserIdFromRequest(request)

  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const cifra = await prisma.cifra.findUnique({ where: { id } })

  if (!cifra) {
    return NextResponse.json({ error: 'Cifra não encontrada' }, { status: 404 })
  }

  if (cifra.userId !== userId) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  }

  await prisma.cifra.delete({ where: { id } })

  return new NextResponse(null, { status: 204 })
}
