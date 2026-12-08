'use client'

import { useState } from 'react'
import { ListasTab } from './listas-tab'

type Lista = {
  id: string
  name: string
  _count: { items: number }
}

type Props = {
  listas: Lista[]
}

export function ListasClient({ listas: initialListas }: Props) {
  const [listas, setListas] = useState<Lista[]>(initialListas)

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
    <ListasTab
      listas={listas}
      onCreate={createLista}
      onRename={renameLista}
      onDelete={deleteLista}
    />
  )
}
