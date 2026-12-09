import { ArrowUpDown, Check } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'

type ReorderBarProps = {
  isReordering: boolean
  onToggle: () => void
}

export function ReorderBar({ isReordering, onToggle }: ReorderBarProps) {
  if (!isReordering) {
    return (
      <div className="mt-3 flex justify-end">
        <button type="button" onClick={onToggle} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] text-text-muted hover:bg-surface-hover hover:text-text">
          <ArrowUpDown size={15} strokeWidth={ICON_STROKE_WIDTH} />
          Organizar
        </button>
      </div>
    )
  }
  return (
    <div className="sticky top-0 z-20 mt-3 flex items-center gap-3 rounded-xl border border-accent/40 bg-surface-secondary px-3 py-2">
      <p className="min-w-0 flex-1 text-[12.5px] leading-snug text-text-muted">Arraste pela alça para mudar a ordem. O botão vermelho tira do repertório.</p>
      <button type="button" onClick={onToggle} className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-interactive px-3 text-[13px] font-semibold text-on-interactive hover:brightness-110">
        <Check size={15} strokeWidth={ICON_STROKE_WIDTH} />
        Concluir
      </button>
    </div>
  )
}
