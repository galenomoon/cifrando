import { NextResponse } from 'next/server'
import { prisma } from '../prisma'

export async function requireSetlistOwner(setlistId: string, userId: string) {
  const setlist = await prisma.setlist.findUnique({ where: { id: setlistId } })
  if (!setlist || setlist.deletedAt) {
    return NextResponse.json({ error: 'Este repertório ainda não chegou ao servidor. Espere sincronizar e tente de novo.' }, { status: 404 })
  }
  if (setlist.ownerId !== userId) return NextResponse.json({ error: 'Só o dono do repertório pode convidar e mudar o nível das pessoas' }, { status: 403 })
  return null
}
