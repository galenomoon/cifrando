'use client'

import { useState } from 'react'
import { FiX } from 'react-icons/fi'

type Props = {
  listName: string
  onConfirm: (columns: 1 | 2) => void
  onClose: () => void
}

export function ListaExportSheet({ listName, onConfirm, onClose }: Props) {
  const [columns, setColumns] = useState<1 | 2>(1)

  return (
    <div className="fixed inset-0 z-[60] flex items-end" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div
        className="w-full rounded-t-3xl pt-5 pb-8 flex flex-col"
        style={{ backgroundColor: '#242424' }}
      >
        <div className="flex items-center justify-between px-5 mb-6">
          <h2 className="text-base font-bold text-white">Exportar PDF</h2>
          <button onClick={onClose} className="p-2 rounded-full" style={{ color: '#585757' }}>
            <FiX size={20} />
          </button>
        </div>

        <div className="px-5 mb-6">
          <p className="text-xs mb-3" style={{ color: '#585757' }}>Layout das cifras</p>
          <div className="flex gap-2">
            <button
              onClick={() => setColumns(1)}
              className="flex-1 py-2.5 rounded-full text-sm font-bold active:scale-95 touch-manipulation"
              style={{
                backgroundColor: columns === 1 ? '#2DDBFE' : '#2A2A2A',
                color: columns === 1 ? '#111' : '#585757',
              }}
            >
              1 coluna
            </button>
            <button
              onClick={() => setColumns(2)}
              className="flex-1 py-2.5 rounded-full text-sm font-bold active:scale-95 touch-manipulation"
              style={{
                backgroundColor: columns === 2 ? '#2DDBFE' : '#2A2A2A',
                color: columns === 2 ? '#111' : '#585757',
              }}
            >
              2 colunas
            </button>
          </div>
        </div>

        <div className="px-5">
          <button
            onClick={() => onConfirm(columns)}
            className="w-full py-3.5 rounded-full text-sm font-bold active:scale-95 touch-manipulation"
            style={{ backgroundColor: '#2DDBFE', color: '#111' }}
          >
            Exportar
          </button>
        </div>
      </div>
    </div>
  )
}
