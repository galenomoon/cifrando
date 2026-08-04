import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { CifrasClient } from '../../_components/cifras-client'

export default async function CifrasPage() {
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
      content: true,
    },
  })

  const serializedCifras = cifras.map(cifra => ({
    ...cifra,
    updatedAt: cifra.updatedAt.toISOString(),
  }))

  return <CifrasClient username={user.username} cifras={serializedCifras} />
}
