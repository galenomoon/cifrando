import { cookies } from 'next/headers'
import { redirect, notFound } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { CifraPageClient } from '../../_components/cifra-page-client'

type PageProps = { params: Promise<{ id: string }> }

export default async function EditCifraPage({ params }: PageProps) {
  const { id } = await params

  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value

  if (!token) redirect('/')

  const payload = verifyToken(token)
  if (!payload) redirect('/')

  const cifra = await prisma.cifra.findUnique({
    where: { id },
    select: {
      id: true, title: true, artist: true, key: true,
      capo: true, isPublic: true, slug: true, content: true, userId: true,
    },
  })

  if (!cifra) notFound()
  if (cifra.userId !== payload.userId) redirect('/app')

  return (
    <CifraPageClient
      mode="edit"
      initialData={{
        id: cifra.id,
        title: cifra.title ?? '',
        artist: cifra.artist ?? '',
        key: cifra.key ?? '',
        capo: cifra.capo,
        isPublic: cifra.isPublic,
        slug: cifra.slug ?? '',
        content: cifra.content,
      }}
    />
  )
}
