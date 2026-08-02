'use client'

import Image from 'next/image'
import { useState, useEffect } from 'react'
import { FiX } from 'react-icons/fi'
import { ApoiarArtista } from './apoiar-artista'

const TOOLTIP_KEY = 'cifrando:apoiar-tooltip-seen'

export function LogoButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [showTooltip, setShowTooltip] = useState(false)

  useEffect(() => {
    if (localStorage.getItem(TOOLTIP_KEY)) return
    setShowTooltip(true)
  }, [])

  function handleOpen() {
    localStorage.setItem(TOOLTIP_KEY, '1')
    setShowTooltip(false)
    setIsOpen(true)
  }

  function dismissTooltip() {
    localStorage.setItem(TOOLTIP_KEY, '1')
    setShowTooltip(false)
  }

  return (
    <>
      <div className="relative">
        <button
          onClick={handleOpen}
          className="w-11 h-11 flex items-center justify-center touch-manipulation active:scale-95 transition-transform duration-150"
          aria-label="Sobre o Cifrando"
        >
          <Image src="/icon-button.svg" alt="Cifrando" width={44} height={44} priority />
        </button>

        {showTooltip && (
          <div
            className="absolute right-0 top-full mt-2 z-[70] flex items-start gap-2 rounded-2xl px-3 py-2.5 shadow-xl"
            style={{ backgroundColor: '#2DDBFE', width: 200 }}
          >
            <p className="text-xs font-bold leading-snug flex-1" style={{ color: '#0f1117' }}>
              Clique aqui para apoiar o ARTISTA desenvolvedor 🫀
            </p>
            <button
              onClick={dismissTooltip}
              className="mt-0.5 shrink-0 active:scale-90"
              aria-label="Fechar dica"
              style={{ color: '#0f1117', opacity: 0.6 }}
            >
              <FiX size={13} />
            </button>
          </div>
        )}
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex flex-col"
          style={{ backgroundColor: '#0f1117' }}
        >
          <div className="flex justify-end p-4">
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Fechar"
              className="w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90"
              style={{ backgroundColor: '#1e2130', color: '#6b7280' }}
            >
              <FiX size={18} />
            </button>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-8 px-6">
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-bold tracking-tight" style={{ color: '#E1E1E1' }}>
                APOIE UM ARTISTA 🫀
              </h2>
              <p className="text-xs leading-relaxed" style={{ color: 'rgba(225, 225, 225, 0.4)' }}>
                GVLENO, artista, desenvolvedor e criador do CIFRANDO
              </p>
            </div>
            <iframe
              src="https://open.spotify.com/embed/artist/3mXZnWfNuGU6kjyU0NF62f?utm_source=generator&theme=1"
              width="100%"
              height="352"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              style={{ borderRadius: 12, border: 'none', maxWidth: 400 }}
            />
            <div className="w-full max-w-sm">
              <ApoiarArtista />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
