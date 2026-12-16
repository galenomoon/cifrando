import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { SyncSetlistMember } from '@cifrando/core'
import { moveSetlistItem } from '../../../database/setlists-repository'
import type { SetlistDetailItem } from '../../../database/setlist-detail'
import { BreakItemRow } from './break-item-row'
import { SongItemRow } from './song-item-row'

type SetlistItemsProps = {
  items: SetlistDetailItem[]
  members: SyncSetlistMember[]
  canEdit: boolean
  onPlayFrom: (itemIndex: number) => void
}

export function SetlistItems({ items, members, canEdit, onPlayFrom }: SetlistItemsProps) {
  const firstNameByUserId = new Map(members.map(member => [member.userId, member.artistName.split(' ')[0]]))
  const isShared = members.length > 1
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function moveDroppedItem({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    const targetIndex = items.findIndex(item => item.id === over.id)
    moveSetlistItem(String(active.id), targetIndex)
  }

  return (
    <DndContext sensors={canEdit ? sensors : undefined} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis]} onDragEnd={moveDroppedItem}>
      <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
        <ol aria-label="Músicas do repertório" className="mt-1.5 flex flex-col">
          {items.map((item, index) => {
            if (item.kind === 'break') return <BreakItemRow key={item.id} item={item} canEdit={canEdit} />
            const addedByName = isShared && item.addedById ? (firstNameByUserId.get(item.addedById) ?? null) : null
            return <SongItemRow key={item.id} item={item} canEdit={canEdit} addedByName={addedByName} onPlayFromHere={() => onPlayFrom(index)} />
          })}
        </ol>
      </SortableContext>
    </DndContext>
  )
}
