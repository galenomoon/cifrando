import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core'
import { GripVertical } from 'lucide-react'
import type { ReactNode } from 'react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'

type SortableHandleProps = {
  label: string
  attributes: DraggableAttributes
  listeners: DraggableSyntheticListeners
  children?: ReactNode
}

export function SortableHandle({ label, attributes, listeners, children }: SortableHandleProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title="Arraste para mudar a ordem"
      data-no-pull-refresh
      {...attributes}
      {...listeners}
      className="grid h-11 w-7 shrink-0 cursor-grab touch-none place-items-center rounded-md font-mono text-[12px] text-text-faint hover:bg-surface-hover hover:text-text active:cursor-grabbing"
    >
      {children && <span className="md:group-hover:hidden">{children}</span>}
      <GripVertical size={16} strokeWidth={ICON_STROKE_WIDTH} className={children ? 'hidden md:group-hover:block' : ''} />
    </button>
  )
}
