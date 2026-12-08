import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import type { SetlistSong } from '../../../database/setlist-song'

type SetlistContextBarProps = {
  setlistSong: SetlistSong
}

const NAV_CLASS_NAME = 'flex h-8 max-w-[42%] items-center gap-1 rounded-lg bg-surface-hover px-2.5 text-[12.5px] text-text-muted hover:text-text'

function buildItemPath(setlistId: string, itemId: string) {
  return `/repertorios/${setlistId}/musica/${itemId}`
}

export function SetlistContextBar({ setlistSong }: SetlistContextBarProps) {
  const { setlist, previous, next, number, total } = setlistSong
  return (
    <nav aria-label="Navegação no repertório" className="flex items-center gap-1 pt-2 text-[12.5px] text-text-muted">
      {previous && (
        <Link to={buildItemPath(setlist.id, previous.itemId)} replace className={NAV_CLASS_NAME} aria-label={`Anterior: ${previous.title}`}>
          <ChevronLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />
          <span className="truncate">{previous.title}</span>
        </Link>
      )}
      <Link to={`/repertorios/${setlist.id}`} className="min-w-0 flex-1 truncate text-center hover:text-text">
        <strong className="font-semibold text-text">{setlist.name}</strong> · {number} de {total}
      </Link>
      {next && (
        <Link to={buildItemPath(setlist.id, next.itemId)} replace className={NAV_CLASS_NAME} aria-label={`Próxima: ${next.title}`}>
          <span className="truncate">{next.title}</span>
          <ChevronRight size={15} strokeWidth={ICON_STROKE_WIDTH} />
        </Link>
      )}
    </nav>
  )
}
