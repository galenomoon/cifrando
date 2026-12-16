import type { LucideIcon } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'

type SongMenuItemProps = {
  icon: LucideIcon
  label: string
  isDanger?: boolean
  isPressed?: boolean
  className?: string
  onSelect: () => void
}

export function SongMenuItem({ icon: Icon, label, isDanger = false, isPressed, className = '', onSelect }: SongMenuItemProps) {
  return (
    <button
      type="button"
      role={isPressed === undefined ? 'menuitem' : 'menuitemcheckbox'}
      aria-checked={isPressed}
      onClick={onSelect}
      className={`flex min-h-[48px] w-full items-center gap-3 rounded-md px-2.5 text-left text-[15px] hover:bg-surface-hover md:min-h-[30px] md:text-[13.5px] ${isDanger ? 'text-danger' : 'text-text'} ${className}`}
    >
      <Icon size={16} strokeWidth={ICON_STROKE_WIDTH} className={isDanger ? 'text-danger' : 'text-text-muted'} />
      {label}
    </button>
  )
}
