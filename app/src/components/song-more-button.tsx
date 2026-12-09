import { Ellipsis } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { openSongMenu } from '../stores/song-menu-store'

type SongMoreButtonProps = {
  songId: string
}

export function SongMoreButton({ songId }: SongMoreButtonProps) {
  return (
    <button
      type="button"
      aria-label="Mais ações da música"
      title="Mais ações"
      aria-haspopup="menu"
      onClick={event => {
        const rect = event.currentTarget.getBoundingClientRect()
        openSongMenu({ songId, x: rect.right - 240, y: rect.bottom + 4 })
      }}
      className="grid size-9 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text"
    >
      <Ellipsis size={18} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
