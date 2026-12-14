import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import { restrictToHorizontalAxis } from '@dnd-kit/modifiers'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { useLocation } from 'react-router'
import { useCloseTab } from '../hooks/use-close-tab'
import { useOpenTabs } from '../hooks/use-open-tabs'
import { findTabIcon } from '../utils/find-tab-icon'
import { moveDroppedTab } from '../utils/move-dropped-tab'
import { NewTabButton } from './new-tab-button'
import { TabBarItem } from './tab-bar-item'

export function TabBar() {
  const tabs = useOpenTabs()
  const { pathname } = useLocation()
  const closeAndMoveToNeighbor = useCloseTab()
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))
  const activeIndex = tabs.findIndex(tab => tab.path === pathname)

  return (
    <nav
      aria-label="Abas abertas"
      className="hidden h-[38px] shrink-0 overflow-x-auto bg-surface-secondary px-2.5 shadow-[inset_0_-1px_0_var(--color-border)] [scrollbar-width:none] md:flex"
    >
      <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToHorizontalAxis]} onDragEnd={moveDroppedTab}>
        <SortableContext items={tabs.map(tab => tab.key)} strategy={horizontalListSortingStrategy}>
          {tabs.map((tab, index) => (
            <TabBarItem
              key={tab.key}
              tab={tab}
              icon={findTabIcon(tab.path)}
              isActive={index === activeIndex}
              showsDivider={index !== activeIndex && index + 1 !== activeIndex && index < tabs.length - 1}
              onClose={() => closeAndMoveToNeighbor(tab.key, tab.path)}
            />
          ))}
        </SortableContext>
      </DndContext>
      <NewTabButton />
    </nav>
  )
}
