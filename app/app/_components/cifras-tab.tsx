'use client'

import Link from 'next/link'

type Cifra = {
  id: string
  title: string
  artist: string | null
  key: string | null
  capo: number
  isPublic: boolean
  updatedAt: string
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

export function CifrasTab({ cifras }: { cifras: Cifra[] }) {
  if (cifras.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-8 text-center">
        <div className="border border-dashed border-[#2a2e3d] rounded-sm p-12 max-w-sm w-full">
          <p className="text-[#545870] text-3xl mb-4 select-none">♩</p>
          <p className="text-[#c8cdd6] text-sm mb-1">Nenhuma cifra ainda</p>
          <p className="text-[#545870] text-xs mb-8">
            Escreva sua primeira música e ela aparece aqui.
          </p>
          <Link
            href="/app/new"
            className="inline-flex items-center gap-2 bg-[#e8b84a] text-[#0f1117] px-5 py-2.5 text-sm font-semibold rounded-sm hover:bg-[#d4a53e] transition-colors"
          >
            <span className="text-lg leading-none -mt-px">+</span>
            Criar cifra
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-6 space-y-2">
      {cifras.map(cifra => (
        <Link
          key={cifra.id}
          href={`/app/${cifra.id}`}
          className="flex items-center justify-between px-4 py-3.5 bg-[#161922] border border-[#2a2e3d] rounded-sm hover:border-[#3a3f52] hover:bg-[#1a1d2a] transition-colors group"
        >
          <div className="min-w-0">
            <p className="text-[#c8cdd6] text-sm truncate group-hover:text-white transition-colors">
              {cifra.title || 'Sem título'}
            </p>
            {cifra.artist && (
              <p className="text-[#545870] text-xs mt-0.5 truncate">{cifra.artist}</p>
            )}
          </div>
          <div className="flex items-center gap-3 ml-4 shrink-0">
            {cifra.key && (
              <span className="text-[#e8b84a] text-xs">{cifra.key}</span>
            )}
            <span className="text-[#545870] text-[10px]">
              {cifra.isPublic ? 'público' : 'privado'}
            </span>
            <span className="text-[#3a3f52] text-[10px]">{formatDate(cifra.updatedAt)}</span>
          </div>
        </Link>
      ))}
    </div>
  )
}
