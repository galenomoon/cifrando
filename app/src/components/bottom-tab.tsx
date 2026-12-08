import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'

type BottomTabProps = {
  path: string
  label: string
  icon: LucideIcon
}

function composeBottomTabClassName({ isActive }: { isActive: boolean }) {
  const base = 'group flex h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px]'
  if (isActive) return `${base} text-text`
  return `${base} text-text-faint`
}

export function BottomTab({ path, label, icon: Icon }: BottomTabProps) {
  return (
    <NavLink to={path} end={path === '/'} className={composeBottomTabClassName}>
      <Icon size={20} strokeWidth={ICON_STROKE_WIDTH} className="group-aria-[current=page]:text-accent" />
      {label}
    </NavLink>
  )
}
