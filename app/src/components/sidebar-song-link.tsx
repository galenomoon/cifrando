import { NavLink } from 'react-router'

type SidebarSongLinkProps = {
  songId: string
  title: string
  musicalKey: string
}

function composeSidebarSongLinkClassName({ isActive }: { isActive: boolean }) {
  const base = 'mx-1.5 flex h-[30px] items-center gap-2 rounded-md pr-2.5 pl-3.5 text-[13.5px]'
  if (isActive) return `${base} bg-interactive/20 text-text`
  return `${base} text-text-muted hover:bg-surface-hover hover:text-text`
}

export function SidebarSongLink({ songId, title, musicalKey }: SidebarSongLinkProps) {
  return (
    <NavLink to={`/musica/${songId}`} className={composeSidebarSongLinkClassName}>
      <span className="min-w-0 flex-1 truncate">{title}</span>
      <span className="font-mono text-[11px] font-semibold text-text-faint">{musicalKey}</span>
    </NavLink>
  )
}
