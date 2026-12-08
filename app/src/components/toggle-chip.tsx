import type { LucideIcon } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'

type ToggleChipProps = {
  label: string
  icon: LucideIcon
  isActive: boolean
  onToggle: () => void
}

export function ToggleChip({ label, icon: Icon, isActive, onToggle }: ToggleChipProps) {
  const stateClassName = isActive ? 'bg-text text-surface' : 'bg-surface-hover text-text-muted hover:text-text'
  return (
    <button type="button" aria-pressed={isActive} onClick={onToggle} className={`flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[12.5px] ${stateClassName}`}>
      <Icon size={15} strokeWidth={ICON_STROKE_WIDTH} />
      {label}
    </button>
  )
}
