import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Ellipsis, Play } from 'lucide-react'
import { Link } from 'react-router'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import type { SetlistDetailItem } from '../../../database/setlist-detail'
import { useSongMenuTrigger } from '../../../hooks/use-song-menu-trigger'
import { openSongMenu } from '../../../stores/song-menu-store'
import { RemoveItemButton } from './remove-item-button'
import { ShowKeyButton } from './show-key-button'
import { SortableHandle } from './sortable-handle'

type SongItemRowProps = {
  item: SetlistDetailItem
  canEdit: boolean
  addedByName: string | null
  onPlayFromHere: () => void
}

const MENU_WIDTH = 240
const ROW_ICON_BUTTON_CLASS_NAME = 'hidden size-9 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text md:grid'

function describeSubtitle(artist: string, addedByName: string | null) {
  if (!addedByName) return artist
  return `${artist} · por ${addedByName}`
}

export function SongItemRow({ item, canEdit, addedByName, onPlayFromHere }: SongItemRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id, disabled: !canEdit })
  const title = item.song?.title ?? 'Música removida'
  const songId = item.song?.id ?? ''
  const menuTargets = canEdit ? { setlistItem: { itemId: item.id, note: item.note } } : {}
  const songMenuTrigger = useSongMenuTrigger(songId, menuTargets)

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group flex items-center gap-1.5 border-b border-border bg-surface py-1 ${isDragging ? 'relative z-10 rounded-lg opacity-90 shadow-lg' : ''}`}
    >
      {canEdit && (
        <SortableHandle label={`Mover ${title}`} attributes={attributes} listeners={listeners}>
          {item.songNumber}
        </SortableHandle>
      )}
      {!canEdit && <span className="w-7 shrink-0 text-center font-mono text-[12px] text-text-faint">{item.songNumber}</span>}
      <div className="min-w-0 flex-1 py-1">
        <Link to={`/repertorios/${item.setlistId}/musica/${item.id}`} {...songMenuTrigger} className="block truncate text-[15px] font-medium [-webkit-touch-callout:none] hover:underline">
          {title}
        </Link>
        <span className="block truncate text-[12.5px] text-text-faint">{describeSubtitle(item.song?.artist ?? '', addedByName)}</span>
        {item.note && <span className="mt-0.5 block text-[12.5px] text-text-faint italic">{item.note}</span>}
      </div>
      {item.song && <ShowKeyButton item={item} songTitle={title} originalKey={item.song.originalKey} canEdit={canEdit} />}
      {!item.song && canEdit && <RemoveItemButton itemId={item.id} label={`Tirar ${title} do repertório`} />}
      <button type="button" aria-label={`Tocar a partir de ${title}`} title="Tocar a partir daqui" onClick={onPlayFromHere} className={ROW_ICON_BUTTON_CLASS_NAME}>
        <Play size={15} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
      {item.song && (
        <button
          type="button"
          aria-label={`Mais ações de ${title}`}
          aria-haspopup="menu"
          onClick={event => {
            const rect = event.currentTarget.getBoundingClientRect()
            openSongMenu({ songId, x: rect.right - MENU_WIDTH, y: rect.bottom + 4, ...menuTargets })
          }}
          className={`${ROW_ICON_BUTTON_CLASS_NAME} md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100`}
        >
          <Ellipsis size={16} strokeWidth={ICON_STROKE_WIDTH} />
        </button>
      )}
    </li>
  )
}
