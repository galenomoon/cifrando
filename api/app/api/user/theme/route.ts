import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserIdFromRequest } from '@/lib/auth'

export async function PATCH(request: NextRequest) {
  const userId = getUserIdFromRequest(request)
  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const body = await request.json()
  const { viewerTheme } = body

  if (viewerTheme !== 'dark' && viewerTheme !== 'light') {
    return NextResponse.json({ error: 'Tema inválido' }, { status: 400 })
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { viewerTheme },
    select: { viewerTheme: true },
  })

  return NextResponse.json({ user })
}
