'use client'

import { useState } from 'react'

export function ExploreTab() {
  const [query, setQuery] = useState('')

  return (
    <div className="max-w-2xl mx-auto px-5 py-6">
      <div className="relative mb-8">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar cifras públicas..."
          className="w-full bg-[#161922] border border-[#2a2e3d] rounded-sm px-4 py-3 text-sm text-[#c8cdd6] placeholder-[#545870] focus:outline-none focus:border-[#3a3f52] transition-colors"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#545870] text-xs">⌕</span>
      </div>

      <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
        <p className="text-[#3a3f52] text-3xl mb-4 select-none">◎</p>
        <p className="text-[#545870] text-xs">Busca de cifras públicas — em breve</p>
      </div>
    </div>
  )
}
