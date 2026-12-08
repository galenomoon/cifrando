import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { CifraViewClient } from './_components/cifra-view-client'

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ listaId?: string }>
}

export default async function CifraViewPage({ params, searchParams }: PageProps) {
  const [{ id }, { listaId }] = await Promise.all([params, searchParams])

  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  const payload = token ? verifyToken(token) : null

  const [cifra, viewer, preference, lista] = await Promise.all([
    prisma.cifra.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        artist: true,
        key: true,
        capo: true,
        isPublic: true,
        content: true,
        userId: true,
        user: { select: { username: true, artistName: true } },
      },
    }),
    payload?.userId
      ? prisma.user.findUnique({
          where: { id: payload.userId },
          select: { viewerTheme: true },
        })
      : null,
    payload?.userId
      ? prisma.cifraPreference.findUnique({
          where: { userId_cifraId: { userId: payload.userId, cifraId: id } },
          select: { transposeOffset: true },
        })
      : null,
    listaId && payload?.userId
      ? prisma.lista.findUnique({
          where: { id: listaId },
          select: {
            id: true,
            name: true,
            userId: true,
            items: {
              orderBy: { position: 'asc' },
              select: { cifra: { select: { id: true, title: true } } },
            },
          },
        })
      : null,
  ])

  if (!cifra) notFound()
  if (!cifra.isPublic && cifra.userId !== payload?.userId) notFound()

  const isLoggedIn = !!payload
  const isOwner = cifra.userId === payload?.userId
  const defaultIsDark = (viewer?.viewerTheme ?? 'dark') !== 'light'
  const savedTransposeOffset = preference?.transposeOffset ?? 0

  let playlistNav = null
  if (lista && lista.userId === payload?.userId) {
    const currentIndex = lista.items.findIndex(item => item.cifra.id === id)
    if (currentIndex !== -1) {
      playlistNav = {
        listaId: lista.id,
        listaTitle: lista.name,
        prevCifra: currentIndex > 0 ? lista.items[currentIndex - 1].cifra : null,
        nextCifra: currentIndex < lista.items.length - 1 ? lista.items[currentIndex + 1].cifra : null,
      }
    }
  }

  return (
    <CifraViewClient
      id={cifra.id}
      title={cifra.title}
      artist={cifra.artist ?? ''}
      keyName={cifra.key ?? ''}
      capo={cifra.capo}
      content={cifra.content}
      isOwner={isOwner}
      isLoggedIn={isLoggedIn}
      authorUsername={cifra.user.username}
      defaultIsDark={defaultIsDark}
      savedTransposeOffset={savedTransposeOffset}
      playlistNav={playlistNav}
    />
  )
}
