import Link from 'next/link'
import { FiPlus } from 'react-icons/fi'
import { BottomNav } from '../_components/bottom-nav'
import { LogoButton } from '@/components/logo-button'

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#1F1F1F' }}>
      <header className="px-5 pt-12 pb-5 flex items-center justify-between shrink-0">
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
        <LogoButton />
      </header>
      <main className="flex-1 overflow-auto pb-28">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
