import { Link } from 'react-router'
import { KeyPill } from './key-pill'
import { SongThumb } from './song-thumb'

type SongListItemProps = {
  to: string
  title: string
  subtitle: string
  musicalKey?: string
  isTransposed?: boolean
}

export function SongListItem({ to, title, subtitle, musicalKey = '', isTransposed = false }: SongListItemProps) {
  return (
    <Link to={to} className="flex min-h-[58px] items-center gap-3 border-b border-border px-1.5 py-2 hover:bg-surface-secondary">
      <SongThumb title={title} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{title}</span>
        <span className="block truncate text-[12.5px] text-text-faint">{subtitle}</span>
      </span>
      <KeyPill musicalKey={musicalKey} isTransposed={isTransposed} />
    </Link>
  )
}
