'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MdMusicNote } from 'react-icons/md'
import { FiCompass, FiPlus } from 'react-icons/fi'
import { CifrasTab } from './cifras-tab'
import { ExploreTab } from './explore-tab'

type Tab = 'cifras' | 'explorar'

type Cifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
  capo: number
  isPublic: boolean
  updatedAt: string
}

type User = {
  id: string
  username: string
  artistName: string
}

type Props = {
  user: User
  cifras: Cifra[]
}

export function AppClient({ user, cifras: initialCifras }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('cifras')
  const [cifras, setCifras] = useState<Cifra[]>(initialCifras)

  async function deleteCifra(id: string) {
    setCifras(prev => prev.filter(c => c.id !== id))
    await fetch(`/api/cifras/${id}`, { method: 'DELETE' })
  }

  return (
    <div className="min-h-screen bg-[#0f1117] flex flex-col">
      <header className="sticky top-0 z-10 bg-[#0f1117] border-b border-[#2a2e3d] px-5 py-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[#2DDBFE] text-sm leading-none">◆</span>
          <span className="text-[#c8cdd6] text-xs font-semibold tracking-[0.2em] uppercase">
            cifrando
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[#545870] text-xs">@{user.username}</span>
          <Link
            href="/app/new"
            className="hidden md:flex items-center gap-1.5 bg-[#2DDBFE] text-[#0f1117] px-3 py-1.5 text-xs font-semibold rounded-sm hover:bg-[#1BC5E5] transition-colors"
          >
            <span className="text-base leading-none -mt-px">+</span>
            Nova cifra
          </Link>
        </div>
      </header>

      <nav className="hidden md:flex border-b border-[#2a2e3d] px-5 shrink-0">
        <button
          onClick={() => setActiveTab('cifras')}
          className={`px-1 py-3 text-xs tracking-wide mr-6 border-b-2 transition-colors ${
            activeTab === 'cifras'
              ? 'border-[#2DDBFE] text-[#c8cdd6]'
              : 'border-transparent text-[#545870] hover:text-[#c8cdd6]'
          }`}
        >
          Minhas Cifras
        </button>
        <button
          onClick={() => setActiveTab('explorar')}
          className={`px-1 py-3 text-xs tracking-wide border-b-2 transition-colors ${
            activeTab === 'explorar'
              ? 'border-[#2DDBFE] text-[#c8cdd6]'
              : 'border-transparent text-[#545870] hover:text-[#c8cdd6]'
          }`}
        >
          Explorar
        </button>
      </nav>

      <main className="flex-1 overflow-auto pb-28 md:pb-0">
        <div className="max-w-4xl mx-auto w-full">
          {activeTab === 'cifras' ? <CifrasTab cifras={cifras} onDelete={deleteCifra} /> : <ExploreTab />}
        </div>
      </main>

      <nav
        className="fixed bottom-0 left-0 right-0 md:hidden bg-[#0f1117] border-t border-[#2a2e3d]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex items-end h-16">
          <button
            onClick={() => setActiveTab('cifras')}
            className="flex-1 flex flex-col items-center justify-center gap-1 h-full transition-colors"
          >
            <MdMusicNote
              size={21}
              style={{ color: activeTab === 'cifras' ? '#2DDBFE' : '#3a3f52' }}
            />
            <span
              className="text-[10px] tracking-wide transition-colors"
              style={{ color: activeTab === 'cifras' ? '#2DDBFE' : '#545870' }}
            >
              Cifras
            </span>
          </button>

          <div className="relative w-20 flex items-end justify-center pb-1">
            <Link
              href="/app/new"
              aria-label="Nova cifra"
              className="absolute flex items-center justify-center rounded-full bg-[#2DDBFE] text-[#0f1117] transition-transform active:scale-95"
              style={{
                width: 52,
                height: 52,
                top: -26,
                boxShadow: '0 0 28px rgba(45,219,254,0.25), 0 4px 16px rgba(0,0,0,0.5)',
              }}
            >
              <FiPlus size={24} strokeWidth={2.5} />
            </Link>
          </div>

          <button
            onClick={() => setActiveTab('explorar')}
            className="flex-1 flex flex-col items-center justify-center gap-1 h-full transition-colors"
          >
            <FiCompass
              size={20}
              style={{ color: activeTab === 'explorar' ? '#2DDBFE' : '#3a3f52' }}
            />
            <span
              className="text-[10px] tracking-wide transition-colors"
              style={{ color: activeTab === 'explorar' ? '#2DDBFE' : '#545870' }}
            >
              Explorar
            </span>
          </button>
        </div>
      </nav>
    </div>
  )
}
