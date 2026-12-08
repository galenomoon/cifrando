import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { ConfiguracoesPerfilForm } from './_components/configuracoes-perfil-form'
import { ConfiguracoesSenhaForm } from './_components/configuracoes-senha-form'
import { ConfiguracoesTemaForm } from './_components/configuracoes-tema-form'
import { ConfiguracoesLogoutButton } from './_components/configuracoes-logout-button'

export default async function ConfiguracoesPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  if (!token) redirect('/')

  const payload = verifyToken(token)
  if (!payload) redirect('/')

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { artistName: true, username: true, viewerTheme: true },
  })
  if (!user) redirect('/')

  return (
    <div className="px-6 pt-8 pb-24 max-w-md mx-auto space-y-12">
      <h1 className="text-xl font-bold text-white">Configurações</h1>
      <ConfiguracoesPerfilForm
        initialArtistName={user.artistName}
        initialUsername={user.username}
      />
      <hr className="border-[#2a2e3d]" />
      <ConfiguracoesTemaForm
        initialTheme={(user.viewerTheme === 'light' ? 'light' : 'dark')}
      />
      <hr className="border-[#2a2e3d]" />
      <ConfiguracoesSenhaForm />
      <hr className="border-[#2a2e3d]" />
      <ConfiguracoesLogoutButton />
    </div>
  )
}
