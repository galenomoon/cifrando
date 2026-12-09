import type { LucideIcon } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'

type NotesToolbarButtonProps = {
  icon: LucideIcon
  label: string
  isActive?: boolean
  onPress: () => void
}

export function NotesToolbarButton({ icon: Icon, label, isActive = false, onPress }: NotesToolbarButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={isActive}
      onMouseDown={event => event.preventDefault()}
      onClick={onPress}
      className={`grid size-7 place-items-center rounded-md ${isActive ? 'bg-surface-active text-text' : 'text-text-muted hover:bg-surface-hover hover:text-text'}`}
    >
      <Icon size={15} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
