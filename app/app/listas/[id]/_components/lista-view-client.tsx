'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable'
import { FiChevronLeft, FiPlus } from 'react-icons/fi'
import { SortableListaItem } from './sortable-lista-item'
import { AddCifraSheet } from './add-cifra-sheet'

type Cifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
  isPublic: boolean
}

type ListaItem = {
  id: string
  position: number
  cifra: Cifra
}

type Lista = {
  id: string
  name: string
  items: ListaItem[]
}

type UserCifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
}

type Props = {
  lista: Lista
  userCifras: UserCifra[]
}

export function ListaViewClient({ lista, userCifras }: Props) {
  const router = useRouter()
  const [items, setItems] = useState<ListaItem[]>(lista.items)
  const [reorderMode, setReorderMode] = useState(false)
  const [showAddSheet, setShowAddSheet] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  )

  const cifrasInLista = new Set(items.map(i => i.cifra.id))

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    setItems(prev => {
      const oldIndex = prev.findIndex(i => i.cifra.id === active.id)
      const newIndex = prev.findIndex(i => i.cifra.id === over.id)
      return arrayMove(prev, oldIndex, newIndex)
    })
  }

  async function handleSaveOrder() {
    setReorderMode(false)
    const cifraIds = items.map(i => i.cifra.id)
    await fetch(`/api/listas/${lista.id}/reorder`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cifraIds }),
    })
  }

  function handleRemoveCifra(cifraId: string) {
    setItems(prev => prev.filter(i => i.cifra.id !== cifraId))
    fetch(`/api/listas/${lista.id}/items/${cifraId}`, { method: 'DELETE' })
  }

  function handleAddCifra(cifra: UserCifra) {
    const newItem: ListaItem = {
      id: `temp-${Date.now()}`,
      position: items.length,
      cifra: { ...cifra, isPublic: false },
    }
    setItems(prev => [...prev, newItem])
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#1F1F1F' }}>
      {showAddSheet && (
        <AddCifraSheet
          listaId={lista.id}
          allCifras={userCifras}
          cifrasInLista={cifrasInLista}
          onAdd={handleAddCifra}
          onClose={() => setShowAddSheet(false)}
        />
      )}

      <header className="px-5 pt-12 pb-5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => router.push('/app/listas')}
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 active:scale-95 touch-manipulation"
            style={{ backgroundColor: '#2A2A2A' }}
            aria-label="Voltar"
          >
            <FiChevronLeft size={20} style={{ color: '#E1E1E1' }} />
          </button>
          <h1 className="text-xl font-bold text-white truncate">{lista.name}</h1>
        </div>

        {reorderMode ? (
          <button
            onClick={handleSaveOrder}
            className="px-4 py-2 rounded-full text-sm font-bold active:scale-95 touch-manipulation"
            style={{ backgroundColor: '#2DDBFE', color: '#111' }}
          >
            Pronto
          </button>
        ) : (
          <button
            onClick={() => setReorderMode(true)}
            className="px-4 py-2 rounded-full text-sm font-bold active:scale-95 touch-manipulation"
            style={{ backgroundColor: '#2A2A2A', color: '#585757' }}
          >
            Reorganizar
          </button>
        )}
      </header>

      <main className="flex-1 overflow-auto px-5 pb-28">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-sm font-bold mb-2" style={{ color: '#585757' }}>
              Lista vazia
            </p>
            <p className="text-xs leading-relaxed" style={{ color: '#3a3a3a' }}>
              Adicione cifras usando o botão abaixo.
            </p>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items.map(i => i.cifra.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {items.map(item => (
                  <SortableListaItem
                    key={item.id}
                    cifra={item.cifra}
                    reorderMode={reorderMode}
                    listaId={lista.id}
                    onRemove={handleRemoveCifra}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </main>

      {!reorderMode && (
        <div className="fixed bottom-8 left-0 right-0 flex justify-center px-5">
          <button
            onClick={() => setShowAddSheet(true)}
            className="flex items-center gap-2 px-6 py-3.5 rounded-full font-bold shadow-lg active:scale-95 touch-manipulation"
            style={{ backgroundColor: '#2DDBFE', color: '#111' }}
          >
            <FiPlus size={18} strokeWidth={3} />
            Adicionar cifra
          </button>
        </div>
      )}
    </div>
  )
}
