import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'

export default async function AppPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value

  if (!token) redirect('/')

  const payload = verifyToken(token)
  if (!payload) redirect('/')

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { username: true, artistName: true },
  })

  if (!user) redirect('/')

  return (
    <div className="min-h-screen bg-[#0f1117] flex flex-col">
      <header className="border-b border-[#2a2e3d] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-[#e8b84a] text-base leading-none">◆</span>
          <span className="text-[#c8cdd6] text-sm font-semibold tracking-[0.22em] uppercase">
            cifrando
          </span>
        </div>
        <span className="text-[#545870] text-xs">
          @{user.username}
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-3">
          <p className="text-[#c8cdd6] text-sm">
            Bem-vindo, <span className="text-[#e8b84a]">{user.artistName}</span>
          </p>
          <p className="text-[#545870] text-xs">
            Dashboard em construção...
          </p>
        </div>
      </main>
    </div>
  )
}
