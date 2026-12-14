import type { DragEndEvent } from '@dnd-kit/core'
import { moveTab, readOpenTabs } from '../stores/open-tabs-store'

export function moveDroppedTab({ active, over }: Pick<DragEndEvent, 'active' | 'over'>) {
  if (!over || active.id === over.id) return
  moveTab(String(active.id), readOpenTabs().findIndex(tab => tab.key === over.id))
}
