'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Link from 'next/link'
import { FiX } from 'react-icons/fi'
import { RiDraggable } from 'react-icons/ri'
import { IoMdMusicalNote } from 'react-icons/io'
import { PiMicrophoneStageFill } from 'react-icons/pi'

type Cifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
  isPublic: boolean
}

type Props = {
  cifra: Cifra
  reorderMode: boolean
  listaId: string
  onRemove: (cifraId: string) => void
}

export function SortableListaItem({ cifra, reorderMode, listaId, onRemove }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: cifra.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <Link
        href={`/app/${cifra.id}?listaId=${listaId}`}
        className="flex items-center gap-3 px-4 py-4 rounded-3xl active:scale-[0.99] transition-transform"
        style={{ backgroundColor: '#2DDBFE' }}
        onClick={e => { if (reorderMode) e.preventDefault() }}
      >
        {reorderMode && (
          <span
            {...attributes}
            {...listeners}
            className="touch-none shrink-0 cursor-grab active:cursor-grabbing"
            style={{ color: '#222' }}
          >
            <RiDraggable size={22} />
          </span>
        )}

        <div className="flex-1 min-w-0">
          <p className="text-base font-bold leading-snug pr-2" style={{ color: '#111111' }}>
            {cifra.title || 'Sem título'}
          </p>
          <div className="flex items-center gap-3 flex-wrap mt-1">
            {cifra.artist && (
              <span className="flex items-center gap-1.5">
                <div className="p-1 bg-black/5 rounded-lg">
                  <PiMicrophoneStageFill size={11} style={{ color: '#333' }} />
                </div>
                <span className="text-xs font-medium" style={{ color: '#333' }}>{cifra.artist}</span>
              </span>
            )}
            {cifra.key && (
              <span className="flex items-center gap-1.5">
                <div className="p-1 bg-black/5 rounded-lg">
                  <IoMdMusicalNote size={11} style={{ color: '#333' }} />
                </div>
                <span className="text-xs font-medium" style={{ color: '#333' }}>{cifra.key}</span>
              </span>
            )}
          </div>
        </div>

        {reorderMode && (
          <button
            onClick={e => { e.preventDefault(); e.stopPropagation(); onRemove(cifra.id) }}
            className="shrink-0 p-1.5 rounded-full active:scale-95"
            style={{ backgroundColor: 'rgba(0,0,0,0.1)' }}
            aria-label="Remover da lista"
          >
            <FiX size={16} style={{ color: '#222' }} />
          </button>
        )}
      </Link>
    </div>
  )
}
