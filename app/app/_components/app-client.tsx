'use client'

import { useState } from 'react'
import Link from 'next/link'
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

export function AppClient({ user, cifras }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('cifras')

  return (
    <div className="min-h-screen bg-[#0f1117] flex flex-col pb-16 md:pb-0">
      <header className="border-b border-[#2a2e3d] px-5 py-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[#2DDBFE] text-sm leading-none">◆</span>
          <span className="text-[#c8cdd6] text-xs font-semibold tracking-[0.2em] uppercase">
            cifrando
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[#545870] text-xs hidden md:block">@{user.username}</span>
          <Link
            href="/app/new"
            className="flex items-center gap-1.5 bg-[#2DDBFE] text-[#0f1117] px-3 py-1.5 text-xs font-semibold rounded-sm hover:bg-[#1BC5E5] transition-colors"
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

      <main className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto w-full">
          {activeTab === 'cifras' ? <CifrasTab cifras={cifras} /> : <ExploreTab />}
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 md:hidden border-t border-[#2a2e3d] bg-[#161922] flex">
        <button
          onClick={() => setActiveTab('cifras')}
          className={`flex-1 py-4 text-xs tracking-wide transition-colors ${
            activeTab === 'cifras' ? 'text-[#2DDBFE]' : 'text-[#545870]'
          }`}
        >
          Minhas Cifras
        </button>
        <button
          onClick={() => setActiveTab('explorar')}
          className={`flex-1 py-4 text-xs tracking-wide transition-colors ${
            activeTab === 'explorar' ? 'text-[#2DDBFE]' : 'text-[#545870]'
          }`}
        >
          Explorar
        </button>
      </nav>
    </div>
  )
}
