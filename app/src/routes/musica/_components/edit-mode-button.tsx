import { PenLine } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'

type EditModeButtonProps = {
  onEdit: () => void
}

export function EditModeButton({ onEdit }: EditModeButtonProps) {
  return (
    <button
      type="button"
      onClick={onEdit}
      aria-label="Editar"
      title="Editar (⌘E)"
      className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] text-text-muted hover:bg-surface-hover hover:text-text"
    >
      <PenLine size={15} strokeWidth={ICON_STROKE_WIDTH} />
      <span className="hidden md:inline">Editar</span>
    </button>
  )
}
