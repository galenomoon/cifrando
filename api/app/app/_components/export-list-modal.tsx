'use client'

import { useState } from 'react'
import { FiDownload, FiCheckSquare, FiSquare } from 'react-icons/fi'
import { downloadListPDF } from '@/lib/pdf/export-pdf'

type ExportCifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
  capo: number
  content: string
}

type Props = {
  cifras: ExportCifra[]
  onClose: () => void
}

export function ExportListModal({ cifras, onClose }: Props) {
  const [selected, setSelected] = useState<Set<string>>(
    new Set(cifras.map(c => c.id))
  )
  const [isExporting, setIsExporting] = useState(false)

  function toggleCifra(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function toggleAll() {
    if (selected.size === cifras.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(cifras.map(c => c.id)))
    }
  }

  async function handleExport() {
    const toExport = cifras.filter(c => selected.has(c.id))
    if (toExport.length === 0) return
    setIsExporting(true)
    try {
      await downloadListPDF({ cifras: toExport, listName: 'lista', columns: 1 })
    } finally {
      setIsExporting(false)
    }
  }

  const allSelected = selected.size === cifras.length

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end md:items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-md rounded-t-3xl md:rounded-3xl"
        style={{ backgroundColor: '#13161f', maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase" style={{ color: '#3a3f52' }}>
            Exportar lista
          </p>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full text-sm active:scale-90"
            style={{ backgroundColor: '#1e2130', color: '#6b7280' }}
          >
            ✕
          </button>
        </div>

        <button
          onClick={toggleAll}
          className="flex items-center gap-3 px-5 py-3 text-sm font-medium"
          style={{ color: allSelected ? '#2DDBFE' : '#545870' }}
        >
          {allSelected ? <FiCheckSquare size={16} /> : <FiSquare size={16} />}
          {allSelected ? 'Desmarcar todas' : 'Selecionar todas'}
          <span className="ml-auto text-xs" style={{ color: '#3a3f52' }}>
            {selected.size}/{cifras.length}
          </span>
        </button>

        <div className="flex-1 overflow-y-auto px-5 pb-3" style={{ borderTop: '1px solid #1e2130' }}>
          {cifras.map(cifra => {
            const isSelected = selected.has(cifra.id)
            return (
              <button
                key={cifra.id}
                onClick={() => toggleCifra(cifra.id)}
                className="flex items-center gap-3 w-full py-3.5 text-left border-b active:opacity-70 transition-opacity"
                style={{ borderColor: '#1e2130' }}
              >
                {isSelected ? (
                  <FiCheckSquare size={16} style={{ color: '#2DDBFE', flexShrink: 0 }} />
                ) : (
                  <FiSquare size={16} style={{ color: '#3a3f52', flexShrink: 0 }} />
                )}
                <span className="flex-1 min-w-0">
                  <span
                    className="block text-sm font-medium truncate"
                    style={{ color: isSelected ? '#c8cdd6' : '#545870' }}
                  >
                    {cifra.title || 'Sem título'}
                  </span>
                  {cifra.artist && (
                    <span className="block text-xs truncate" style={{ color: '#3a3f52' }}>
                      {cifra.artist}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>

        <div className="px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <button
            onClick={handleExport}
            disabled={selected.size === 0 || isExporting}
            className="w-full rounded-2xl flex items-center justify-center gap-2 text-sm font-bold transition-all active:scale-[0.98] disabled:opacity-40"
            style={{ height: 56, backgroundColor: '#2DDBFE', color: '#111111' }}
          >
            {isExporting ? (
              <div
                className="w-4 h-4 rounded-full border-2 animate-spin"
                style={{ borderColor: '#11111130', borderTopColor: '#111111' }}
              />
            ) : (
              <FiDownload size={16} />
            )}
            {isExporting ? 'Gerando PDF…' : `Exportar ${selected.size} cifra${selected.size !== 1 ? 's' : ''}`}
          </button>
        </div>
      </div>
    </div>
  )
}
