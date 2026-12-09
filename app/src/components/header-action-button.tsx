import type { LucideIcon } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'

type HeaderActionButtonProps = {
  icon: LucideIcon
  label: string
  isPrimary?: boolean
  onPress: () => void
}

export function HeaderActionButton({ icon: Icon, label, isPrimary = false, onPress }: HeaderActionButtonProps) {
  const colorClassName = isPrimary ? 'bg-interactive text-on-interactive hover:brightness-110' : 'bg-surface-hover text-text hover:bg-surface-active'
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onPress}
      className={`flex size-9 shrink-0 items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap sm:w-auto sm:px-3 ${colorClassName}`}
    >
      <Icon size={16} strokeWidth={ICON_STROKE_WIDTH} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}
