'use client'

import { useColorScheme } from '@/hooks/use-color-scheme'

type FabButtonProps = {
  icon: React.ReactNode
  active?: boolean
  primary?: boolean
  loading?: boolean
  onClick: () => void
  title: string
}

export function FabButton({ icon, active, primary, loading, onClick, title }: FabButtonProps) {
  const isGolden = primary || active
  return (
    <button
      onClick={onClick}
      aria-label={title}
      className="w-11 h-11 rounded-full flex items-center justify-center border transition-all duration-200 active:scale-95"
      style={{
        backgroundColor: isGolden ? '#2DDBFE' : '#1a1e2b',
        borderColor: isGolden ? '#2DDBFE' : '#252838',
        color: isGolden ? '#0f1117' : '#c8cdd6',
        boxShadow: '0 2px 12px rgba(0,0,0,0.4)',
      }}
    >
      {loading ? (
        <div
          className="w-4 h-4 rounded-full border-2 animate-spin"
          style={{ borderColor: '#0f111730', borderTopColor: '#0f1117' }}
        />
      ) : (
        icon
      )}
    </button>
  )
}

type BottomSheetProps = {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}

export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  const [isDark] = useColorScheme()

  const bg      = isDark ? '#13161f' : '#f4f6fb'
  const handle  = isDark ? '#2a2e3d' : '#d1d5e0'
  const titleC  = isDark ? '#3a3f52' : '#9ca3af'
  const closeBg = isDark ? '#1e2130' : '#e2e6f0'
  const closeC  = isDark ? '#6b7280' : '#6b7280'
  const borderT = isDark ? 'rgba(45,219,254,0.1)' : 'rgba(0,0,0,0.06)'
  const shadow  = isDark
    ? '0 -12px 48px rgba(0,0,0,0.6)'
    : '0 -8px 32px rgba(0,0,0,0.12)'

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[60]"
      style={{
        transform: open ? 'translateY(0)' : 'translateY(110%)',
        transition: 'transform 0.34s cubic-bezier(0.32, 0.72, 0, 1)',
        pointerEvents: open ? 'auto' : 'none',
        willChange: 'transform',
      }}
    >
      <div
        style={{
          backgroundColor: bg,
          borderTop: `1px solid ${borderT}`,
          borderRadius: '28px 28px 0 0',
          boxShadow: shadow,
          padding: '12px 20px calc(1.75rem + env(safe-area-inset-bottom))',
        }}
      >
        {/* Handle row: drag indicator centrado + botão fechar à direita */}
        <div className="flex items-center justify-between mb-4">
          <div className="w-11 h-11" />
          <div className="w-10 h-[3px] rounded-full" style={{ backgroundColor: handle }} />
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="w-11 h-11 flex items-center justify-center rounded-full transition-all active:scale-90 text-sm"
            style={{ backgroundColor: closeBg, color: closeC }}
          >
            ✕
          </button>
        </div>

        <p
          className="text-[11px] font-bold tracking-[0.14em] uppercase mb-5"
          style={{ color: titleC }}
        >
          {title}
        </p>

        {children}
      </div>
    </div>
  )
}
