'use client'

import { FiWifiOff } from 'react-icons/fi'
import { useOnlineStatus } from '@/hooks/use-online-status'

export function OfflineBanner() {
  const isOnline = useOnlineStatus()

  if (isOnline) return null

  return (
    <div
      className="fixed left-0 right-0 z-[90] flex items-center justify-center gap-2 py-2 text-xs font-semibold"
      style={{
        top: 'env(safe-area-inset-top)',
        backgroundColor: '#2a1a00',
        color: '#f59e0b',
        borderBottom: '1px solid rgba(245,158,11,0.2)',
      }}
    >
      <FiWifiOff size={12} />
      Offline — apenas visualização disponível
    </div>
  )
}
