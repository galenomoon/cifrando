import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { AppClient } from './_components/app-client'

export default async function AppPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value

  if (!token) redirect('/')

  const payload = verifyToken(token)
  if (!payload) redirect('/')

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, username: true, artistName: true },
  })

  if (!user) redirect('/')

  const cifras = await prisma.cifra.findMany({
    where: { userId: payload.userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true, title: true, artist: true, key: true,
      capo: true, isPublic: true, slug: true, updatedAt: true,
    },
  })

  const listas = await prisma.lista.findMany({
    where: { userId: payload.userId },
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, _count: { select: { items: true } } },
  })

  const serializedCifras = cifras.map(cifra => ({
    ...cifra,
    updatedAt: cifra.updatedAt.toISOString(),
  }))

  return <AppClient user={user} cifras={serializedCifras} listas={listas} />
}
