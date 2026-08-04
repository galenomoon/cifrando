'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FiMoreVertical, FiEdit2, FiTrash2, FiDownload } from 'react-icons/fi'
import { downloadListPDF } from '@/lib/pdf/export-pdf'

type Lista = {
  id: string
  name: string
  _count: { items: number }
}

type Props = {
  lista: Lista
  onRename: (id: string, name: string) => void
  onDelete: (id: string) => void
}

export function ListaCard({ lista, onRename, onDelete }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [nameInput, setNameInput] = useState(lista.name)
  const [exportingPDF, setExportingPDF] = useState(false)

  function handleMenuToggle(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    setMenuOpen(prev => !prev)
  }

  function handleRenameStart(e: React.MouseEvent) {
    e.preventDefault()
    setMenuOpen(false)
    setNameInput(lista.name)
    setRenaming(true)
  }

  function handleRenameSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!nameInput.trim()) return
    onRename(lista.id, nameInput.trim())
    setRenaming(false)
  }

  async function handleExportPDF(e: React.MouseEvent) {
    e.preventDefault()
    setMenuOpen(false)
    setExportingPDF(true)
    try {
      const res = await fetch(`/api/listas/${lista.id}`)
      const data = await res.json()
      const cifras = data.lista.items.map((item: { cifra: { title: string; artist: string | null; key: string | null; capo: number; content: string } }) => item.cifra)
      await downloadListPDF({ cifras, listName: lista.name, columns: 1 })
    } finally {
      setExportingPDF(false)
    }
  }

  function handleDeleteStart(e: React.MouseEvent) {
    e.preventDefault()
    setMenuOpen(false)
    setConfirmingDelete(true)
  }

  function handleDeleteConfirm(e: React.MouseEvent) {
    e.preventDefault()
    onDelete(lista.id)
  }

  const songCount = lista._count.items
  const songLabel = songCount === 1 ? '1 música' : `${songCount} músicas`

  if (confirmingDelete) {
    return (
      <div
        className="flex items-center justify-between px-4 py-4 rounded-2xl"
        style={{ backgroundColor: '#2A2A2A', border: '1px solid rgba(224,108,117,0.3)' }}
      >
        <div className="min-w-0">
          <p className="text-xs mb-0.5" style={{ color: '#585757' }}>Excluir lista?</p>
          <p className="text-sm font-bold text-white truncate">{lista.name}</p>
        </div>
        <div className="flex items-center gap-2 ml-4 shrink-0">
          <button
            onClick={handleDeleteConfirm}
            className="px-4 py-2 rounded-full text-white text-xs font-bold active:scale-95 touch-manipulation"
            style={{ backgroundColor: '#c0392b' }}
          >
            Excluir
          </button>
          <button
            onClick={() => setConfirmingDelete(false)}
            className="px-4 py-2 rounded-full text-xs font-bold active:scale-95 touch-manipulation"
            style={{ backgroundColor: '#333', color: '#585757' }}
          >
            Cancelar
          </button>
        </div>
      </div>
    )
  }

  if (renaming) {
    return (
      <form
        onSubmit={handleRenameSubmit}
        className="flex items-center gap-3 px-4 py-3 rounded-2xl"
        style={{ backgroundColor: '#2A2A2A' }}
      >
        <input
          autoFocus
          value={nameInput}
          onChange={e => setNameInput(e.target.value)}
          className="flex-1 bg-transparent text-sm font-bold text-white outline-none"
        />
        <button
          type="submit"
          className="px-3 py-1.5 rounded-full text-xs font-bold active:scale-95"
          style={{ backgroundColor: '#2DDBFE', color: '#111' }}
        >
          Salvar
        </button>
        <button
          type="button"
          onClick={() => setRenaming(false)}
          className="px-3 py-1.5 rounded-full text-xs font-bold active:scale-95"
          style={{ backgroundColor: '#333', color: '#585757' }}
        >
          Cancelar
        </button>
      </form>
    )
  }

  return (
    <div className="relative">
      {menuOpen && (
        <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
      )}
      <Link
        href={`/app/listas/${lista.id}`}
        className="flex items-center justify-between px-4 py-4 rounded-2xl active:scale-[0.99] transition-transform"
        style={{ backgroundColor: '#2A2A2A' }}
      >
        <div className="min-w-0">
          <p className="text-sm font-bold text-white truncate">{lista.name}</p>
          <p className="text-xs mt-0.5" style={{ color: '#585757' }}>{songLabel}</p>
        </div>
      </Link>

      <button
        onClick={handleMenuToggle}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full z-20 active:scale-95 touch-manipulation"
        style={{ color: '#585757' }}
        aria-label="Opções da lista"
      >
        <FiMoreVertical size={20} />
      </button>

      {menuOpen && (
        <div
          className="absolute right-2 top-full mt-2 z-20 rounded-2xl shadow-2xl overflow-hidden min-w-[160px]"
          style={{ backgroundColor: '#2A2A2A', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          <button
            onClick={handleRenameStart}
            className="flex items-center gap-3 w-full px-4 py-3.5 text-sm"
            style={{ color: '#E1E1E1' }}
          >
            <FiEdit2 size={14} />
            Renomear
          </button>
          <button
            onClick={handleExportPDF}
            disabled={exportingPDF}
            className="flex items-center gap-3 w-full px-4 py-3.5 text-sm disabled:opacity-50"
            style={{ color: '#E1E1E1' }}
          >
            <FiDownload size={14} />
            {exportingPDF ? 'Gerando PDF…' : 'Exportar PDF'}
          </button>
          <button
            onClick={handleDeleteStart}
            className="flex items-center gap-3 w-full px-4 py-3.5 text-sm"
            style={{ color: '#e74c3c' }}
          >
            <FiTrash2 size={14} />
            Excluir
          </button>
        </div>
      )}
    </div>
  )
}
