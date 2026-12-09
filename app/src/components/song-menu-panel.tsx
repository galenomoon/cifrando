import { useEffect } from 'react'
import type { ReactNode } from 'react'

type SongMenuPanelProps = {
  title: string
  x: number
  y: number
  onClose: () => void
  children: ReactNode
}

const PANEL_WIDTH = 240
const PANEL_MAX_HEIGHT = 340
const VIEWPORT_GAP = 8

function clampToViewport(position: number, size: number, viewportSize: number) {
  return Math.max(VIEWPORT_GAP, Math.min(position, viewportSize - size - VIEWPORT_GAP))
}

export function SongMenuPanel({ title, x, y, onClose, children }: SongMenuPanelProps) {
  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      onClose()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  const position = {
    '--menu-x': `${clampToViewport(x, PANEL_WIDTH, window.innerWidth)}px`,
    '--menu-y': `${clampToViewport(y, PANEL_MAX_HEIGHT, window.innerHeight)}px`,
  } as React.CSSProperties

  return (
    <div
      className="fixed inset-0 z-40 flex items-end bg-black/45 md:block md:bg-transparent"
      onClick={onClose}
      onContextMenu={event => {
        event.preventDefault()
        onClose()
      }}
    >
      <div
        role="menu"
        aria-label={title}
        style={position}
        onClick={event => event.stopPropagation()}
        className="w-full rounded-t-2xl border-t border-border bg-surface px-3 pt-2.5 pb-[calc(16px+env(safe-area-inset-bottom))] md:fixed md:top-[var(--menu-y)] md:left-[var(--menu-x)] md:w-[240px] md:rounded-lg md:border md:bg-surface-secondary md:p-1 md:shadow-2xl"
      >
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-surface-active md:hidden" />
        <p className="truncate px-2.5 pb-1.5 text-[13px] font-medium text-text-faint md:hidden">{title}</p>
        {children}
      </div>
    </div>
  )
}
