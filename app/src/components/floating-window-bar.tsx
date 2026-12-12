import { Maximize2 } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { leaveFloatingWindow } from '../stores/floating-window-store'

export function FloatingWindowBar() {
  return (
    <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border bg-surface-secondary pr-1 pl-3 text-[12px] text-text-faint">
      <span className="flex-1">Flutuando por cima dos outros apps</span>
      <button type="button" onClick={leaveFloatingWindow} className="flex h-7 items-center gap-1.5 rounded-md px-2 text-text-muted hover:bg-surface-hover hover:text-text">
        <Maximize2 size={14} strokeWidth={ICON_STROKE_WIDTH} />
        Voltar ao normal
      </button>
    </div>
  )
}
