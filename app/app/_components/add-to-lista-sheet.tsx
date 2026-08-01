'use client'

import { useEffect, useState } from 'react'
import { FiX, FiPlus, FiCheck } from 'react-icons/fi'

type ListaOption = {
  id: string
  name: string
  _count: { items: number }
  containsCifra: boolean
}

type Props = {
  cifraId: string
  onClose: () => void
  onCreateLista?: (name: string) => void
}

export function AddToListaSheet({ cifraId, onClose, onCreateLista }: Props) {
  const [listas, setListas] = useState<ListaOption[]>([])
  const [loading, setLoading] = useState(true)
  const [newListaName, setNewListaName] = useState('')
  const [showNewInput, setShowNewInput] = useState(false)

  useEffect(() => {
    fetch(`/api/listas?cifraId=${cifraId}`)
      .then(r => r.json())
      .then(data => {
        setListas(data.listas)
        setLoading(false)
      })
  }, [cifraId])

  async function handleToggle(lista: ListaOption) {
    if (lista.containsCifra) {
      setListas(prev => prev.map(l => l.id === lista.id ? { ...l, containsCifra: false, _count: { items: l._count.items - 1 } } : l))
      await fetch(`/api/listas/${lista.id}/items/${cifraId}`, { method: 'DELETE' })
    } else {
      setListas(prev => prev.map(l => l.id === lista.id ? { ...l, containsCifra: true, _count: { items: l._count.items + 1 } } : l))
      await fetch(`/api/listas/${lista.id}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cifraId }),
      })
    }
  }

  async function handleCreateAndAdd() {
    if (!newListaName.trim()) return
    const name = newListaName.trim()
    setNewListaName('')
    setShowNewInput(false)

    const createRes = await fetch('/api/listas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    const { lista } = await createRes.json()

    await fetch(`/api/listas/${lista.id}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cifraId }),
    })

    setListas(prev => [...prev, { ...lista, _count: { items: 1 }, containsCifra: true }])
    onCreateLista?.(name)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div
        className="w-full rounded-t-3xl pt-5 pb-8 max-h-[70vh] flex flex-col"
        style={{ backgroundColor: '#242424' }}
      >
        <div className="flex items-center justify-between px-5 mb-4">
          <h2 className="text-base font-bold text-white">Adicionar a lista</h2>
          <button onClick={onClose} className="p-2 rounded-full" style={{ color: '#585757' }}>
            <FiX size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-auto px-5">
          {loading ? (
            <p className="text-sm text-center py-8" style={{ color: '#585757' }}>Carregando…</p>
          ) : (
            <div className="space-y-2">
              {listas.map(lista => (
                <button
                  key={lista.id}
                  onClick={() => handleToggle(lista)}
                  className="flex items-center justify-between w-full px-4 py-3.5 rounded-2xl active:scale-[0.98] touch-manipulation"
                  style={{ backgroundColor: '#2A2A2A' }}
                >
                  <div className="text-left min-w-0">
                    <p className="text-sm font-bold text-white truncate">{lista.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: '#585757' }}>
                      {lista._count.items} {lista._count.items === 1 ? 'música' : 'músicas'}
                    </p>
                  </div>
                  {lista.containsCifra && (
                    <FiCheck size={18} style={{ color: '#2DDBFE', flexShrink: 0 }} />
                  )}
                </button>
              ))}

              {showNewInput ? (
                <div
                  className="flex items-center gap-2 px-4 py-3 rounded-2xl"
                  style={{ backgroundColor: '#2A2A2A' }}
                >
                  <input
                    autoFocus
                    value={newListaName}
                    onChange={e => setNewListaName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleCreateAndAdd() }}
                    placeholder="Nome da lista"
                    className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#585757]"
                  />
                  <button
                    onClick={handleCreateAndAdd}
                    className="px-3 py-1.5 rounded-full text-xs font-bold"
                    style={{ backgroundColor: '#2DDBFE', color: '#111' }}
                  >
                    Criar
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowNewInput(true)}
                  className="flex items-center gap-2 w-full px-4 py-3.5 text-sm font-bold active:scale-[0.98] touch-manipulation"
                  style={{ color: '#2DDBFE' }}
                >
                  <FiPlus size={16} />
                  Nova lista
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
