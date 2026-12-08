'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { FiPlus, FiSearch } from 'react-icons/fi'

type Props = {
  onSearchClick: () => void
}

export function NovaCifraMenu({ onSearchClick }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSearchClick() {
    setIsOpen(false)
    onSearchClick()
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setIsOpen(prev => !prev)}
        className="flex items-center gap-3 pl-1.5 pr-5 py-1.5 rounded-full font-bold transition-all active:scale-95 touch-manipulation"
        style={{ backgroundColor: '#2DDBFE' }}
      >
        <span
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: '#111111' }}
        >
          <FiPlus size={16} strokeWidth={3} style={{ color: '#2DDBFE' }} />
        </span>
        <span style={{ color: '#111111' }}>Nova Cifra</span>
      </button>

      {isOpen && (
        <div
          className="absolute left-0 top-full mt-2 w-52 rounded-2xl overflow-hidden z-50 shadow-xl"
          style={{ backgroundColor: '#1e1e1e' }}
        >
          <Link
            href="/app/new"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors active:opacity-70"
            style={{ color: '#c8cdd6' }}
          >
            <FiPlus size={15} />
            Criar do zero
          </Link>
          <button
            onClick={handleSearchClick}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors active:opacity-70"
            style={{ color: '#c8cdd6' }}
          >
            <FiSearch size={15} />
            Importar do Cifra Club
          </button>
        </div>
      )}
    </div>
  )
}
