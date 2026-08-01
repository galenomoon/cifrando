'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FiMoreVertical, FiTrash2, FiGlobe, FiLock } from 'react-icons/fi'

type Cifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
  capo: number
  isPublic: boolean
  updatedAt: string
}

type Props = {
  cifras: Cifra[]
  onDelete: (id: string) => void
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

export function CifrasTab({ cifras, onDelete }: Props) {
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  function handleMenuToggle(e: React.MouseEvent, id: string) {
    e.preventDefault()
    e.stopPropagation()
    setMenuOpenId(prev => (prev === id ? null : id))
  }

  function handleConfirmDelete(e: React.MouseEvent, id: string) {
    e.preventDefault()
    e.stopPropagation()
    setMenuOpenId(null)
    setConfirmingId(id)
  }

  function handleDelete(e: React.MouseEvent, id: string) {
    e.preventDefault()
    setConfirmingId(null)
    onDelete(id)
  }

  function handleCancel(e: React.MouseEvent) {
    e.preventDefault()
    setConfirmingId(null)
  }

  if (cifras.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[65vh] px-8 text-center">
        <div className="border border-dashed border-[#2a2e3d] rounded-xl p-12 max-w-xs w-full">
          <p className="text-[#2a2e3d] text-5xl mb-5 select-none">♩</p>
          <p className="text-[#c8cdd6] text-sm font-semibold mb-1.5">Nenhuma cifra ainda</p>
          <p className="text-[#545870] text-xs mb-8 leading-relaxed">
            Escreva sua primeira música<br />e ela aparece aqui.
          </p>
          <Link
            href="/app/new"
            className="inline-flex items-center gap-2 bg-[#2DDBFE] text-[#0f1117] px-5 py-2.5 text-sm font-semibold rounded-sm hover:bg-[#1BC5E5] transition-colors active:scale-95"
          >
            <span className="text-lg leading-none -mt-px">+</span>
            Criar cifra
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      {menuOpenId && (
        <div className="fixed inset-0 z-10" onClick={() => setMenuOpenId(null)} />
      )}

      <div className="px-4 pt-4 pb-6 space-y-2 max-w-2xl mx-auto">
        {cifras.map(cifra => {
          const isConfirming = confirmingId === cifra.id
          const isMenuOpen = menuOpenId === cifra.id

          if (isConfirming) {
            return (
              <div
                key={cifra.id}
                className="flex items-center justify-between px-4 py-4 rounded-xl border"
                style={{ background: '#1a1217', borderColor: '#4a2030' }}
              >
                <div className="min-w-0">
                  <p className="text-[#545870] text-xs mb-0.5">Excluir cifra?</p>
                  <p className="text-[#c8cdd6] text-sm font-semibold truncate">
                    {cifra.title || 'Sem título'}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4 shrink-0">
                  <button
                    onClick={e => handleDelete(e, cifra.id)}
                    className="px-3 py-1.5 text-white text-xs font-semibold rounded-sm transition-colors active:scale-95"
                    style={{ background: '#c0392b' }}
                  >
                    Excluir
                  </button>
                  <button
                    onClick={handleCancel}
                    className="px-3 py-1.5 text-[#c8cdd6] text-xs rounded-sm transition-colors"
                    style={{ background: '#2a2e3d' }}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )
          }

          return (
            <div key={cifra.id} className="relative">
              <Link
                href={`/app/${cifra.id}`}
                className="block px-4 py-3.5 rounded-xl border border-[#2a2e3d] bg-[#161922] hover:border-[#3a3f52] hover:bg-[#1a1d2a] transition-colors active:bg-[#1a1d2a] pr-10"
              >
                <div className="flex items-center gap-2 justify-between mb-1.5">
                  <p className="text-[#c8cdd6] text-sm font-semibold truncate leading-snug">
                    {cifra.title || 'Sem título'}
                  </p>
                  {cifra.key && (
                    <span
                      className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-sm leading-none"
                      style={{ background: '#2DDBFE', color: '#0f1117' }}
                    >
                      {cifra.key}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <p className="text-[#545870] text-xs truncate">
                    {cifra.artist ?? <span className="text-[#3a3f52]">sem artista</span>}
                  </p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {cifra.isPublic ? (
                      <FiGlobe size={9} style={{ color: '#2DDBFE' }} />
                    ) : (
                      <FiLock size={9} style={{ color: '#3a3f52' }} />
                    )}
                    <span
                      className="text-[10px]"
                      style={{ color: cifra.isPublic ? '#2DDBFE' : '#3a3f52' }}
                    >
                      {cifra.isPublic ? 'público' : 'privado'}
                    </span>
                    <span className="text-[#2a2e3d] text-[10px]">·</span>
                    <span className="text-[#3a3f52] text-[10px]">{formatDate(cifra.updatedAt)}</span>
                  </div>
                </div>
              </Link>

              <button
                onClick={e => handleMenuToggle(e, cifra.id)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#3a3f52] hover:text-[#c8cdd6] transition-colors z-20 rounded-sm"
                aria-label="Opções"
              >
                <FiMoreVertical size={15} />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 top-full mt-1.5 z-20 bg-[#1e2130] border border-[#2a2e3d] rounded-xl shadow-xl overflow-hidden min-w-[148px]">
                  <button
                    onClick={e => handleConfirmDelete(e, cifra.id)}
                    className="flex items-center gap-2.5 w-full px-4 py-3 text-xs text-[#e74c3c] hover:bg-[#2a2e3d] transition-colors"
                  >
                    <FiTrash2 size={12} />
                    Excluir cifra
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}
