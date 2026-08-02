import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { CifraPageClient } from '../_components/cifra-page-client'

export default async function NewCifraPage() {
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

  return <CifraPageClient mode="new" defaultIsDark={defaultIsDark} />
}
