'use client'

import { useState } from 'react'

const ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
const MODS = ['m', '7', 'M7', 'm7', '9', 'sus4', 'dim', 'aug', 'add9', 'sus2', '5', '/']

type Page = 'roots' | 'mods'

type Props = {
  onInsert: (text: string) => void
  visible: boolean
}

export function EditorToolbar({ onInsert, visible }: Props) {
  const [page, setPage] = useState<Page>('roots')

  if (!visible) return null

  const keys = page === 'roots' ? ROOTS : MODS

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#161922] border-t border-[#2a2e3d] z-10">
      <div className="flex border-b border-[#2a2e3d]">
        <button
          onClick={() => setPage('roots')}
          className={`flex-1 py-2 text-[10px] tracking-widest uppercase transition-colors ${
            page === 'roots' ? 'text-[#e8b84a]' : 'text-[#545870]'
          }`}
        >
          Nota
        </button>
        <button
          onClick={() => setPage('mods')}
          className={`flex-1 py-2 text-[10px] tracking-widest uppercase transition-colors ${
            page === 'mods' ? 'text-[#e8b84a]' : 'text-[#545870]'
          }`}
        >
          Modificador
        </button>
        <button
          onClick={() => onInsert(' ')}
          className="px-3 py-2 text-[10px] tracking-widest uppercase text-[#545870] hover:text-[#c8cdd6] transition-colors border-l border-[#2a2e3d]"
        >
          SPC
        </button>
        <button
          onClick={() => onInsert('// ')}
          className="px-3 py-2 text-[10px] text-[#3a3f52] hover:text-[#545870] transition-colors border-l border-[#2a2e3d] italic"
          title="Inserir comentário"
        >
          //
        </button>
        <button
          onClick={() => onInsert('\b')}
          className="px-3 py-2 text-[10px] text-[#545870] hover:text-[#c8cdd6] transition-colors border-l border-[#2a2e3d]"
        >
          ⌫
        </button>
      </div>

      <div className="grid grid-cols-6 gap-px p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        {keys.map(k => (
          <button
            key={k}
            onClick={() => onInsert(k)}
            className="py-3 text-xs text-[#c8cdd6] bg-[#1a1d2a] rounded-sm hover:bg-[#2a2e3d] hover:text-white active:bg-[#3a3f52] transition-colors"
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  )
}
