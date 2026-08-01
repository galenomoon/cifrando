'use client'

import { useState } from 'react'
import { FiPlus } from 'react-icons/fi'
import { ListaCard } from './lista-card'
import { NovaListaModal } from './nova-lista-modal'

type Lista = {
  id: string
  name: string
  _count: { items: number }
}

type Props = {
  listas: Lista[]
  onCreate: (name: string) => void
  onRename: (id: string, name: string) => void
  onDelete: (id: string) => void
}

export function ListasTab({ listas, onCreate, onRename, onDelete }: Props) {
  const [showModal, setShowModal] = useState(false)

  return (
    <div className="px-5 pt-2">
      {showModal && (
        <NovaListaModal onClose={() => setShowModal(false)} onCreate={onCreate} />
      )}

      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-white">Minhas Listas</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-bold active:scale-95 touch-manipulation"
          style={{ backgroundColor: '#2A2A2A', color: '#2DDBFE' }}
        >
          <FiPlus size={16} />
          Nova lista
        </button>
      </div>

      {listas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-sm font-bold mb-2" style={{ color: '#585757' }}>
            Nenhuma lista ainda
          </p>
          <p className="text-xs leading-relaxed" style={{ color: '#3a3a3a' }}>
            Crie listas para organizar suas cifras em sets e repertórios.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {listas.map(lista => (
            <ListaCard
              key={lista.id}
              lista={lista}
              onRename={onRename}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}
