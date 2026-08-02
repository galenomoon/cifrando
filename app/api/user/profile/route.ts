import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function PATCH(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const body = await request.json()
  const { artistName, username } = body

  if (!artistName || !username) {
    return NextResponse.json({ error: 'Nome artístico e username são obrigatórios' }, { status: 400 })
  }

  const existing = await prisma.user.findFirst({
    where: { username, id: { not: userId } },
    select: { id: true },
  })
  if (existing) {
    return NextResponse.json({ error: 'Este username já está em uso', field: 'username' }, { status: 409 })
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { artistName, username },
    select: { artistName: true, username: true },
  })

  return NextResponse.json({ user })
}
