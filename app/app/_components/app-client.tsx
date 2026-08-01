'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FiPlus, FiUser } from 'react-icons/fi'
import { RiHomeFill, RiSearch2Line, RiSettingsFill } from 'react-icons/ri'
import { HiFolder } from 'react-icons/hi'
import { CifrasTab } from './cifras-tab'
import { ListasTab } from './listas-tab'

type Tab = 'home' | 'lists' | 'search' | 'settings'

type Cifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
  capo: number
  isPublic: boolean
  slug: string | null
  updatedAt: string
}

type Lista = {
  id: string
  name: string
  _count: { items: number }
}

type User = {
  id: string
  username: string
  artistName: string
}

type Props = {
  user: User
  cifras: Cifra[]
  listas: Lista[]
}

function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-8 text-center">
      <p className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: '#2DDBFE' }}>
        Em breve
      </p>
      <h2 className="text-xl font-bold text-white mb-3">{title}</h2>
      <p className="text-sm leading-relaxed max-w-xs" style={{ color: '#585757' }}>
        {description}
      </p>
    </div>
  )
}

const NAV_ITEMS: { id: Tab; icon: React.ElementType }[] = [
  { id: 'home', icon: RiHomeFill },
  { id: 'lists', icon: HiFolder },
  { id: 'search', icon: RiSearch2Line },
  { id: 'settings', icon: RiSettingsFill },
]

export function AppClient({ user, cifras: initialCifras, listas: initialListas }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('home')
  const [cifras, setCifras] = useState<Cifra[]>(initialCifras)
  const [listas, setListas] = useState<Lista[]>(initialListas)

  async function deleteCifra(id: string) {
    setCifras(prev => prev.filter(c => c.id !== id))
    await fetch(`/api/cifras/${id}`, { method: 'DELETE' })
  }

  async function toggleCifraPublic(id: string) {
    const cifra = cifras.find(c => c.id === id)
    if (!cifra) return
    const newIsPublic = !cifra.isPublic
    setCifras(prev => prev.map(c => (c.id === id ? { ...c, isPublic: newIsPublic } : c)))
    await fetch(`/api/cifras/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublic: newIsPublic }),
    })
  }

  async function createLista(name: string) {
    const tempId = `temp-${Date.now()}`
    setListas(prev => [...prev, { id: tempId, name, _count: { items: 0 } }])
    const response = await fetch('/api/listas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    const { lista } = await response.json()
    setListas(prev => prev.map(l => (l.id === tempId ? lista : l)))
  }

  async function renameLista(id: string, name: string) {
    setListas(prev => prev.map(l => (l.id === id ? { ...l, name } : l)))
    await fetch(`/api/listas/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
  }

  async function deleteLista(id: string) {
    setListas(prev => prev.filter(l => l.id !== id))
    await fetch(`/api/listas/${id}`, { method: 'DELETE' })
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#1F1F1F' }}>
      <header className="px-5 pt-12 pb-5 flex items-center justify-between shrink-0">
        <Link
          href="/app/new"
          className="flex items-center gap-3 pl-1.5 pr-5 py-1.5 rounded-full font-bold transition-all active:scale-95 touch-manipulation"
          style={{ backgroundColor: '#2DDBFE' }}
        >
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: '#111111' }}
          >
            <FiPlus size={16} strokeWidth={3} style={{ color: '#2DDBFE' }} />
          </span>
          <span style={{ color: '#111111' }}>Nova Cifra</span>
        </Link>
        <button
          className="w-11 h-11 rounded-full flex items-center justify-center touch-manipulation"
          style={{ backgroundColor: '#2A2A2A' }}
          aria-label="Perfil do usuário"
        >
          <FiUser size={20} style={{ color: '#585757' }} />
        </button>
      </header>

      <main className="flex-1 overflow-auto pb-28">
        {activeTab === 'home' && (
          <CifrasTab
            cifras={cifras}
            username={user.username}
            onDelete={deleteCifra}
            onTogglePublic={toggleCifraPublic}
            onCreateLista={createLista}
          />
        )}
        {activeTab === 'lists' && (
          <ListasTab
            listas={listas}
            onCreate={createLista}
            onRename={renameLista}
            onDelete={deleteLista}
          />
        )}
        {activeTab === 'search' && (
          <ComingSoon
            title="Explorar"
            description="Busque cifras públicas por título ou artista e descubra o que outros compositores estão criando."
          />
        )}
        {activeTab === 'settings' && (
          <ComingSoon
            title="Configurações"
            description="Edite seu perfil, nome artístico, senha e preferências do editor."
          />
        )}
      </main>

      <nav
        className="fixed bottom-6 left-0 right-0 z-50 px-5"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div
          className="flex items-center justify-between p-2 rounded-full max-w-sm mx-auto"
          style={{ backgroundColor: '#292929' }}
        >
          {NAV_ITEMS.map(({ id, icon: Icon }) => {
            const isActive = activeTab === id
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                aria-label={id}
                className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 touch-manipulation"
                style={{ backgroundColor: isActive ? '#2DDBFE' : '#333333' }}
              >
                <Icon size={24} style={{ color: isActive ? '#292929' : '#585757' }} />
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
