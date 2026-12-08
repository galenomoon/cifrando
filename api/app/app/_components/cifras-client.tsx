'use client'

import { useState } from 'react'
import { CifrasTab } from './cifras-tab'

type Cifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
  capo: number
  isPublic: boolean
  slug: string | null
  updatedAt: string
  content: string
}

type Lista = {
  id: string
  name: string
  cifraIds: string[]
}

type Props = {
  username: string
  cifras: Cifra[]
  lists: Lista[]
}

export function CifrasClient({ username, cifras: initialCifras, lists }: Props) {
  const [cifras, setCifras] = useState<Cifra[]>(initialCifras)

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

  return (
    <CifrasTab
      cifras={cifras}
      username={username}
      lists={lists}
      onDelete={deleteCifra}
      onTogglePublic={toggleCifraPublic}
    />
  )
}
