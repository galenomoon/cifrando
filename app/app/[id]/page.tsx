import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { CifraViewClient } from './_components/cifra-view-client'

type PageProps = { params: Promise<{ id: string }> }

export default async function CifraViewPage({ params }: PageProps) {
  const { id } = await params

  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  const payload = token ? verifyToken(token) : null

  const [cifra, viewer] = await Promise.all([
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
  ])

  if (!cifra) notFound()
  if (!cifra.isPublic && cifra.userId !== payload?.userId) notFound()

  const isLoggedIn = !!payload
  const isOwner = cifra.userId === payload?.userId
  const defaultIsDark = (viewer?.viewerTheme ?? 'dark') !== 'light'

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
    />
  )
}
