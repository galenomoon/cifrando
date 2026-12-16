import type { LucideIcon } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'

type MetronomeModeButtonProps = {
  icon: LucideIcon
  label: string
  title: string
  isActive: boolean
  currentBeat: number | null
  isDisabled: boolean
  onToggle: () => void
}

function describeBeatClassName(isActive: boolean, currentBeat: number | null) {
  if (!isActive || currentBeat === null) return 'bg-surface-hover text-text-muted hover:text-text'
  if (currentBeat === 0) return 'bg-accent text-surface'
  return 'bg-text text-surface'
}

export function MetronomeModeButton({ icon: Icon, label, title, isActive, currentBeat, isDisabled, onToggle }: MetronomeModeButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={isDisabled}
      aria-pressed={isActive}
      aria-label={label}
      title={title}
      className={`grid size-9 shrink-0 place-items-center rounded-lg transition-colors duration-75 disabled:opacity-40 ${describeBeatClassName(isActive, currentBeat)}`}
    >
      <Icon size={15} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
