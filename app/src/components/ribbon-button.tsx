import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'

type RibbonButtonProps = {
  path: string
  label: string
  icon: LucideIcon
}

function composeRibbonButtonClassName({ isActive }: { isActive: boolean }) {
  const base = 'grid size-[34px] place-items-center rounded-md transition-colors'
  if (isActive) return `${base} bg-surface-hover text-text`
  return `${base} text-text-faint hover:bg-surface-hover hover:text-text`
}

export function RibbonButton({ path, label, icon: Icon }: RibbonButtonProps) {
  return (
    <NavLink to={path} end={path === '/'} aria-label={label} title={label} className={composeRibbonButtonClassName}>
      <Icon size={18} strokeWidth={ICON_STROKE_WIDTH} />
    </NavLink>
  )
}
