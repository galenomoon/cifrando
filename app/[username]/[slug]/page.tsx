import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { CifraViewClient } from '@/app/app/[id]/_components/cifra-view-client'

type PageProps = { params: Promise<{ username: string; slug: string }> }

async function fetchCifra(username: string, slug: string) {
  return prisma.cifra.findFirst({
    where: {
      slug,
      user: { username },
    },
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
  })
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username, slug } = await params
  const cifra = await fetchCifra(username, slug)

  if (!cifra || !cifra.isPublic) {
    return { title: 'Cifra não encontrada | Cifrando' }
  }

  const title = cifra.artist
    ? `${cifra.title} — ${cifra.artist}`
    : cifra.title

  const description = cifra.artist
    ? `Cifra de ${cifra.title} por ${cifra.artist}, escrita por @${username} no Cifrando.`
    : `Cifra de ${cifra.title}, escrita por @${username} no Cifrando.`

  return {
    title: `${title} | Cifrando`,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      siteName: 'Cifrando',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  }
}

export default async function PublicCifraPage({ params }: PageProps) {
  const { username, slug } = await params

  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  const payload = token ? verifyToken(token) : null

  const cifra = await fetchCifra(username, slug)

  if (!cifra) notFound()
  if (!cifra.isPublic && cifra.userId !== payload?.userId) notFound()

  const preference = payload?.userId
    ? await prisma.cifraPreference.findUnique({
        where: { userId_cifraId: { userId: payload.userId, cifraId: cifra.id } },
        select: { transposeOffset: true },
      })
    : null

  const isLoggedIn = !!payload
  const isOwner = cifra.userId === payload?.userId
  const savedTransposeOffset = preference?.transposeOffset ?? 0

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
      savedTransposeOffset={savedTransposeOffset}
      playlistNav={null}
    />
  )
}
