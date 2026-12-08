import { ListMusic, Users } from 'lucide-react'
import { NavLink } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'

type SidebarSetlistLinkProps = {
  setlistId: string
  name: string
  songCount: number
  isShared: boolean
}

function composeSidebarSetlistLinkClassName({ isActive }: { isActive: boolean }) {
  const base = 'mx-1.5 flex h-[30px] items-center gap-2 rounded-md pr-2.5 pl-3.5 text-[13.5px]'
  if (isActive) return `${base} bg-surface-active text-text`
  return `${base} text-text-muted hover:bg-surface-hover hover:text-text`
}

export function SidebarSetlistLink({ setlistId, name, songCount, isShared }: SidebarSetlistLinkProps) {
  const Icon = isShared ? Users : ListMusic
  return (
    <NavLink to={`/repertorios/${setlistId}`} end className={composeSidebarSetlistLinkClassName}>
      <Icon size={15} strokeWidth={ICON_STROKE_WIDTH} className="shrink-0 text-text-faint" />
      <span className="min-w-0 flex-1 truncate">{name}</span>
      <span className="font-mono text-[11px] text-text-faint">{songCount}</span>
    </NavLink>
  )
}
