import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { moveSetlistItem } from '../../../database/setlists-repository'
import type { SetlistDetailItem } from '../../../database/setlist-detail'
import { BreakItemRow } from './break-item-row'
import { SongItemRow } from './song-item-row'

type SetlistItemsProps = {
  items: SetlistDetailItem[]
  onPlayFrom: (itemIndex: number) => void
}

const TOUCH_HOLD_DELAY_MS = 180

export function SetlistItems({ items, onPlayFrom }: SetlistItemsProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: TOUCH_HOLD_DELAY_MS, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function moveDroppedItem({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    const targetIndex = items.findIndex(item => item.id === over.id)
    moveSetlistItem(String(active.id), targetIndex)
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={moveDroppedItem}>
      <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
        <ol className="mt-1.5 flex flex-col">
          {items.map((item, index) => {
            if (item.kind === 'break') return <BreakItemRow key={item.id} item={item} />
            return <SongItemRow key={item.id} item={item} onPlayFromHere={() => onPlayFrom(index)} />
          })}
        </ol>
      </SortableContext>
    </DndContext>
  )
}
