import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { ListasClient } from '../../_components/listas-client'

export default async function ListasPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  if (!token) redirect('/')

  const payload = verifyToken(token)
  if (!payload) redirect('/')

  const listas = await prisma.lista.findMany({
    where: { userId: payload.userId },
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, _count: { select: { items: true } } },
  })

  return <ListasClient listas={listas} />
}
