import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id: cifraId } = await context.params
  const userId = getUserIdFromRequest(request)

  if (!userId) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const cifra = await prisma.cifra.findUnique({
    where: { id: cifraId },
    select: { isPublic: true, userId: true },
  })

  if (!cifra) return NextResponse.json({ error: 'Cifra não encontrada' }, { status: 404 })
  if (!cifra.isPublic && cifra.userId !== userId) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  const body = await request.json()
  const { transposeOffset } = body

  if (typeof transposeOffset !== 'number' || !Number.isInteger(transposeOffset) || transposeOffset < 0 || transposeOffset > 11) {
    return NextResponse.json({ error: 'transposeOffset deve ser um inteiro entre 0 e 11' }, { status: 400 })
  }

  const preference = await prisma.cifraPreference.upsert({
    where: { userId_cifraId: { userId, cifraId } },
    update: { transposeOffset },
    create: { userId, cifraId, transposeOffset },
  })

  return NextResponse.json({ transposeOffset: preference.transposeOffset })
}
