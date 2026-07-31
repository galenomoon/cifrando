import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { CifraPageClient } from '../_components/cifra-page-client'

export default async function NewCifraPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value

  if (!token) redirect('/')

  const payload = verifyToken(token)
  if (!payload) redirect('/')

  return <CifraPageClient mode="new" />
}
