import { Link } from 'react-router'
import { useSongMenuTrigger } from '../hooks/use-song-menu-trigger'
import { SongThumb } from './song-thumb'
import { SongVisibilityIcon } from './song-visibility-icon'

type SongListItemProps = {
  songId: string
  title: string
  subtitle: string
  isPublic: boolean
}

export function SongListItem({ songId, title, subtitle, isPublic }: SongListItemProps) {
  const songMenuTrigger = useSongMenuTrigger(songId)
  return (
    <Link
      to={`/musica/${songId}`}
      {...songMenuTrigger}
      className="flex min-h-[58px] items-center gap-3 border-b border-border px-1.5 py-2 [-webkit-touch-callout:none] select-none hover:bg-surface-secondary"
    >
      <SongThumb title={title} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{title}</span>
        <span className="block truncate text-[12.5px] text-text-faint">{subtitle}</span>
      </span>
      <SongVisibilityIcon isPublic={isPublic} />
    </Link>
  )
}
