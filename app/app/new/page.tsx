import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { CifraPageClient } from '../_components/cifra-page-client'

type Props = {
  searchParams: Promise<{ from?: string }>
}

export default async function NewCifraPage({ searchParams }: Props) {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value

  if (!token) redirect('/')

  const payload = verifyToken(token)
  if (!payload) redirect('/')

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { viewerTheme: true },
  })

  const defaultIsDark = (user?.viewerTheme ?? 'dark') !== 'light'
  const { from } = await searchParams

  return (
    <CifraPageClient
      mode="new"
      defaultIsDark={defaultIsDark}
      fromCifraClub={from === 'cifraclub'}
    />
  )
}
