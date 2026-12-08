'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { RiHomeFill, RiSearch2Line, RiSettingsFill } from 'react-icons/ri'
import { HiFolder } from 'react-icons/hi'

const NAV_ITEMS = [
  { href: '/app/cifras', label: 'Cifras', icon: RiHomeFill },
  { href: '/app/listas', label: 'Listas', icon: HiFolder },
  { href: '/app/buscar', label: 'Buscar', icon: RiSearch2Line },
  { href: '/app/configuracoes', label: 'Configurações', icon: RiSettingsFill },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-6 left-0 right-0 z-50 px-5"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div
        className="flex items-center justify-between p-2 rounded-full max-w-sm mx-auto"
        style={{ backgroundColor: '#292929' }}
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 touch-manipulation"
              style={{ backgroundColor: isActive ? '#2DDBFE' : '#333333' }}
            >
              <Icon size={24} style={{ color: isActive ? '#292929' : '#585757' }} />
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
