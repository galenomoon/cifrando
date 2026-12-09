import { NavLink } from 'react-router'
import { useSongMenuTrigger } from '../hooks/use-song-menu-trigger'

type SidebarSongLinkProps = {
  songId: string
  title: string
  musicalKey: string
  isOwnVersion: boolean
}

function composeSidebarSongLinkClassName({ isActive }: { isActive: boolean }) {
  const base = 'mx-1.5 flex h-[30px] items-center gap-2 rounded-md pr-2.5 pl-3.5 text-[13.5px]'
  if (isActive) return `${base} bg-interactive/20 text-text`
  return `${base} text-text-muted hover:bg-surface-hover hover:text-text`
}

export function SidebarSongLink({ songId, title, musicalKey, isOwnVersion }: SidebarSongLinkProps) {
  const songMenuTrigger = useSongMenuTrigger(songId)
  return (
    <NavLink to={`/musica/${songId}`} {...songMenuTrigger} className={composeSidebarSongLinkClassName}>
      <span className="min-w-0 flex-1 truncate">
        {title}
        {isOwnVersion && <span className="text-text-faint"> · minha</span>}
      </span>
      <span className="font-mono text-[11px] font-semibold text-text-faint">{musicalKey}</span>
    </NavLink>
  )
}
