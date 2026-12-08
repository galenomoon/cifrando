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
      {...attributes}
      {...listeners}
      className="grid h-11 w-7 shrink-0 cursor-grab touch-none place-items-center text-text-faint hover:text-text active:cursor-grabbing"
    >
      <GripVertical size={16} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
