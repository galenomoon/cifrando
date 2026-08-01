'use client'

import { useState } from 'react'
import { FiX, FiSearch } from 'react-icons/fi'

type Cifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
}

type Props = {
  listaId: string
  allCifras: Cifra[]
  cifrasInLista: Set<string>
  onAdd: (cifra: Cifra) => void
  onClose: () => void
}

export function AddCifraSheet({ listaId, allCifras, cifrasInLista, onAdd, onClose }: Props) {
  const [search, setSearch] = useState('')

  const needle = search.trim().toLowerCase()
  const available = allCifras.filter(c => {
    if (cifrasInLista.has(c.id)) return false
    if (!needle) return true
    return c.title.toLowerCase().includes(needle) || (c.artist ?? '').toLowerCase().includes(needle)
  })

  async function handleAdd(cifra: Cifra) {
    onAdd(cifra)
    onClose()
    await fetch(`/api/listas/${listaId}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cifraId: cifra.id }),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div
        className="w-full rounded-t-3xl pt-5 pb-8 max-h-[75vh] flex flex-col"
        style={{ backgroundColor: '#242424' }}
      >
        <div className="flex items-center justify-between px-5 mb-4">
          <h2 className="text-base font-bold text-white">Adicionar cifra</h2>
          <button onClick={onClose} className="p-2 rounded-full" style={{ color: '#585757' }}>
            <FiX size={20} />
          </button>
        </div>

        <div className="px-5 mb-3">
          <div
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl"
            style={{ backgroundColor: '#2A2A2A' }}
          >
            <FiSearch size={15} style={{ color: '#585757', flexShrink: 0 }} />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por título ou artista…"
              className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#585757]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto px-5">
          {available.length === 0 ? (
            <p className="text-sm text-center py-8" style={{ color: '#585757' }}>
              {needle ? 'Nenhuma cifra encontrada.' : 'Todas as suas cifras já estão nesta lista.'}
            </p>
          ) : (
            <div className="space-y-2">
              {available.map(cifra => (
                <button
                  key={cifra.id}
                  onClick={() => handleAdd(cifra)}
                  className="flex flex-col items-start w-full px-4 py-3.5 rounded-2xl active:scale-[0.98] touch-manipulation"
                  style={{ backgroundColor: '#2A2A2A' }}
                >
                  <p className="text-sm font-bold text-white">{cifra.title || 'Sem título'}</p>
                  {cifra.artist && (
                    <p className="text-xs mt-0.5" style={{ color: '#585757' }}>{cifra.artist}</p>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
