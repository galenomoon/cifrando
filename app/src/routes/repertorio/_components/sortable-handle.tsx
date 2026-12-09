import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core'
import { GripVertical } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'

type SortableHandleProps = {
  label: string
  attributes: DraggableAttributes
  listeners: DraggableSyntheticListeners
}

export function SortableHandle({ label, attributes, listeners }: SortableHandleProps) {
  return (
    <button
      type="button"
      aria-label={label}
      data-no-pull-refresh
      {...attributes}
      {...listeners}
      className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text active:cursor-grabbing"
    >
      <GripVertical size={20} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
