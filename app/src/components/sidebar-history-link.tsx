import { NavLink } from 'react-router'
import type { HistoryEntry } from '../database/history-entry'
import { useSongMenuTrigger } from '../hooks/use-song-menu-trigger'

type SidebarHistoryLinkProps = {
  entry: HistoryEntry
}

function composeSidebarHistoryLinkClassName({ isActive }: { isActive: boolean }) {
  const base = 'mx-1.5 flex h-[30px] items-center gap-2 rounded-md pr-2.5 pl-3.5 text-[13.5px]'
  if (isActive) return `${base} bg-interactive/20 text-text`
  return `${base} text-text-muted hover:bg-surface-hover hover:text-text`
}

export function SidebarHistoryLink({ entry }: SidebarHistoryLinkProps) {
  const songMenuTrigger = useSongMenuTrigger(entry.kind === 'song' ? entry.key : '')
  return (
    <NavLink to={entry.path} {...songMenuTrigger} className={composeSidebarHistoryLinkClassName}>
      <span className="min-w-0 flex-1 truncate">{entry.title}</span>
      {entry.kind === 'cifra-club' && <span className="text-[11px] text-text-faint">Cifra Club</span>}
    </NavLink>
  )
}
