import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { MouseEvent } from 'react'
import { Link } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import type { OpenTab } from '../stores/open-tabs-store'
import { buildTabHref } from '../utils/build-tab-href'

type TabBarItemProps = {
  tab: OpenTab
  icon: LucideIcon
  isActive: boolean
  showsDivider: boolean
  onClose: () => void
}

const ACTIVE_TAB_CLASS_NAME =
  'z-[1] bg-surface text-text before:absolute before:bottom-0 before:-left-2 before:size-2 before:bg-[radial-gradient(circle_at_0_0,transparent_7.5px,var(--color-surface)_8px)] after:absolute after:-right-2 after:bottom-0 after:size-2 after:bg-[radial-gradient(circle_at_100%_0,transparent_7.5px,var(--color-surface)_8px)]'
const INACTIVE_TAB_CLASS_NAME = 'text-text-muted hover:bg-surface-hover hover:text-text'

export function TabBarItem({ tab, icon: TabIcon, isActive, showsDivider, onClose }: TabBarItemProps) {
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: tab.key })

  function closeOnMiddleClick(event: MouseEvent) {
    if (event.button !== 1) return
    event.preventDefault()
    onClose()
  }

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...listeners}
      onAuxClick={closeOnMiddleClick}
      className={`group relative flex h-[31px] w-[210px] min-w-[76px] shrink items-center gap-1 self-end rounded-t-lg pr-1.5 pl-3 text-[12.5px] select-none ${isActive ? ACTIVE_TAB_CLASS_NAME : INACTIVE_TAB_CLASS_NAME} ${isDragging ? 'z-10 cursor-grabbing shadow-md' : ''}`}
    >
      <Link to={buildTabHref(tab)} draggable={false} aria-current={isActive ? 'page' : undefined} className="flex min-w-0 flex-1 items-center gap-2 self-stretch">
        <TabIcon aria-hidden size={14} strokeWidth={ICON_STROKE_WIDTH} className={`shrink-0 ${isActive ? 'text-accent' : 'text-text-faint'}`} />
        <span className="truncate">{tab.title}</span>
      </Link>
      <button
        type="button"
        aria-label={`Fechar aba ${tab.title}`}
        title="Fechar aba (⌘W)"
        onClick={onClose}
        onPointerDown={event => event.stopPropagation()}
        className={`grid size-5 shrink-0 place-items-center rounded-full transition-opacity group-hover:opacity-100 hover:bg-surface-active focus-visible:opacity-100 ${isActive ? 'opacity-100' : 'opacity-0'}`}
      >
        <X size={13} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
      {showsDivider && <span aria-hidden className="absolute top-1/2 right-0 h-4 w-px -translate-y-1/2 bg-border group-hover:opacity-0" />}
    </div>
  )
}
