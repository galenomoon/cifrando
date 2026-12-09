import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Play, X } from 'lucide-react'
import { Link } from 'react-router'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { removeSetlistItem } from '../../../database/setlists-repository'
import { useSongMenuTrigger } from '../../../hooks/use-song-menu-trigger'
import type { SetlistDetailItem } from '../../../database/setlist-detail'
import { ItemNoteField } from './item-note-field'
import { ShowKeyStepper } from './show-key-stepper'
import { SortableHandle } from './sortable-handle'

type SongItemRowProps = {
  item: SetlistDetailItem
  canEdit: boolean
  addedByName: string | null
  onPlayFromHere: () => void
}

export function SongItemRow({ item, canEdit, addedByName, onPlayFromHere }: SongItemRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id, disabled: !canEdit })
  const title = item.song?.title ?? 'Música removida'
  const songMenuTrigger = useSongMenuTrigger(item.song?.id ?? '')
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-2 border-b border-border bg-surface py-1.5 ${isDragging ? 'relative z-10 opacity-80 shadow-lg' : ''}`}
    >
      {canEdit && <SortableHandle label={`Mover ${title}`} attributes={attributes} listeners={listeners} />}
      {!canEdit && <span className="w-7" />}
      <span className="w-5 text-right font-mono text-[12px] text-text-faint">{item.songNumber}</span>
      <div className="min-w-0 flex-1 py-1">
        <Link to={`/repertorios/${item.setlistId}/musica/${item.id}`} {...songMenuTrigger} className="block truncate [-webkit-touch-callout:none] text-[15px] font-medium hover:underline">
          {title}
        </Link>
        <span className="block truncate text-[12.5px] text-text-faint">{item.song?.artist}</span>
        {addedByName && <span className="block text-[11.5px] text-text-faint">adicionada por {addedByName}</span>}
        {canEdit && <ItemNoteField itemId={item.id} note={item.note} />}
        {!canEdit && item.note && <span className="mt-0.5 block text-[12.5px] text-text-faint italic">{item.note}</span>}
      </div>
      {item.song && <ShowKeyStepper item={item} originalKey={item.song.originalKey} canEdit={canEdit} />}
      <button
        type="button"
        aria-label={`Tocar a partir de ${title}`}
        title="Tocar a partir daqui"
        onClick={onPlayFromHere}
        className="hidden size-9 place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text md:grid"
      >
        <Play size={15} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
      {canEdit && (
        <button
          type="button"
          aria-label={`Tirar ${title} do repertório`}
          onClick={() => removeSetlistItem(item.id)}
          className="grid size-9 place-items-center rounded-lg text-text-faint hover:bg-surface-hover hover:text-text"
        >
          <X size={15} strokeWidth={ICON_STROKE_WIDTH} />
        </button>
      )}
    </li>
  )
}
