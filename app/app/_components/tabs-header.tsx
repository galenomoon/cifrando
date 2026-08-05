'use client'

import { useState } from 'react'
import { FiPlus } from 'react-icons/fi'
import { LogoButton } from '@/components/logo-button'
import { useOnlineStatus } from '@/hooks/use-online-status'
import { NovaCifraMenu } from './nova-cifra-menu'
import { CifraClubSearchModal } from './cifra-club-search-modal'

export function TabsHeader() {
  const isOnline = useOnlineStatus()
  const [showSearchModal, setShowSearchModal] = useState(false)

  return (
    <header className="px-5 pt-12 pb-5 flex items-center justify-between shrink-0">
      {isOnline ? (
        <NovaCifraMenu onSearchClick={() => setShowSearchModal(true)} />
      ) : (
        <div
          className="flex items-center gap-3 pl-1.5 pr-5 py-1.5 rounded-full font-bold opacity-30 cursor-not-allowed select-none"
          style={{ backgroundColor: '#333' }}
        >
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: '#222' }}
          >
            <FiPlus size={16} strokeWidth={3} style={{ color: '#777' }} />
          </span>
          <span style={{ color: '#777' }}>Nova Cifra</span>
        </div>
      )}
      <LogoButton />
      {showSearchModal && <CifraClubSearchModal onClose={() => setShowSearchModal(false)} />}
    </header>
  )
}
