'use client'

import Link from 'next/link'
import { FiPlus } from 'react-icons/fi'
import { LogoButton } from '@/components/logo-button'
import { useOnlineStatus } from '@/hooks/use-online-status'

export function TabsHeader() {
  const isOnline = useOnlineStatus()

  return (
    <header className="px-5 pt-12 pb-5 flex items-center justify-between shrink-0">
      {isOnline ? (
        <Link
          href="/app/new"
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
        </Link>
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
    </header>
  )
}
