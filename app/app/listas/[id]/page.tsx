import { cookies } from 'next/headers'
import { redirect, notFound } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { ListaViewClient } from './_components/lista-view-client'

type PageProps = { params: Promise<{ id: string }> }

export default async function ListaPage({ params }: PageProps) {
  const { id } = await params

  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  if (!token) redirect('/')

  const payload = verifyToken(token)
  if (!payload) redirect('/')

  const lista = await prisma.lista.findUnique({
    where: { id },
    include: {
      items: {
        orderBy: { position: 'asc' },
        include: {
          cifra: { select: { id: true, title: true, artist: true, key: true, isPublic: true } },
        },
      },
    },
  })

  if (!lista) notFound()
  if (lista.userId !== payload.userId) redirect('/app')

  const userCifras = await prisma.cifra.findMany({
    where: { userId: payload.userId },
    orderBy: { updatedAt: 'desc' },
    select: { id: true, title: true, artist: true, key: true },
  })

  return <ListaViewClient lista={lista} userCifras={userCifras} />
}
