import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { updateSetlistItem } from '../../../database/setlists-repository'
import type { SetlistDetailItem } from '../../../database/setlist-detail'
import { RemoveItemButton } from './remove-item-button'
import { SortableHandle } from './sortable-handle'

type BreakItemRowProps = {
  item: SetlistDetailItem
  canEdit: boolean
  isReordering: boolean
}

export function BreakItemRow({ item, canEdit, isReordering }: BreakItemRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id, disabled: !isReordering })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex min-h-[44px] items-center gap-2 border-b border-border bg-surface ${isDragging ? 'relative z-10 rounded-lg opacity-90 shadow-lg' : ''}`}
    >
      {isReordering && <RemoveItemButton itemId={item.id} label={`Tirar a divisória ${item.label}`} />}
      <span className="w-5" />
      <input
        aria-label="Nome da divisória"
        defaultValue={item.label}
        readOnly={!canEdit || isReordering}
        onBlur={event => updateSetlistItem(item.id, { label: event.target.value.trim() || 'Intervalo' })}
        className="w-36 bg-transparent text-[11.5px] font-semibold tracking-widest text-text-muted uppercase outline-none focus:text-text"
      />
      <span className="h-px flex-1 bg-border" />
      {isReordering && <SortableHandle label={`Mover divisória ${item.label}`} attributes={attributes} listeners={listeners} />}
    </li>
  )
}
