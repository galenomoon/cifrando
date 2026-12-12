import type { LucideIcon } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'

type SidebarGroupActionProps = {
  icon: LucideIcon
  label: string
  onPress: () => void
}

export function SidebarGroupAction({ icon: Icon, label, onPress }: SidebarGroupActionProps) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onPress} className="grid size-7 shrink-0 place-items-center rounded-md text-text-faint hover:bg-surface-hover hover:text-text">
      <Icon size={14} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
