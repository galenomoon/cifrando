import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { X } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { removeSetlistItem, updateSetlistItem } from '../../../database/setlists-repository'
import type { SetlistDetailItem } from '../../../database/setlist-detail'
import { SortableHandle } from './sortable-handle'

type BreakItemRowProps = {
  item: SetlistDetailItem
  canEdit: boolean
}

export function BreakItemRow({ item, canEdit }: BreakItemRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id, disabled: !canEdit })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-2 border-b border-border bg-surface py-1 ${isDragging ? 'relative z-10 opacity-80 shadow-lg' : ''}`}
    >
      {canEdit && <SortableHandle label={`Mover divisória ${item.label}`} attributes={attributes} listeners={listeners} />}
      {!canEdit && <span className="w-7" />}
      <span className="w-5" />
      <input
        aria-label="Nome da divisória"
        defaultValue={item.label}
        readOnly={!canEdit}
        onBlur={event => updateSetlistItem(item.id, { label: event.target.value.trim() || 'Intervalo' })}
        className="w-36 bg-transparent text-[11.5px] font-semibold tracking-widest text-text-muted uppercase outline-none focus:text-text"
      />
      <span className="h-px flex-1 bg-border" />
      {canEdit && (
        <button
          type="button"
          aria-label={`Tirar a divisória ${item.label}`}
          onClick={() => removeSetlistItem(item.id)}
          className="grid size-9 place-items-center rounded-lg text-text-faint hover:bg-surface-hover hover:text-text"
        >
          <X size={15} strokeWidth={ICON_STROKE_WIDTH} />
        </button>
      )}
    </li>
  )
}
