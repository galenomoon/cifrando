import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useCollapsedGroup } from '../hooks/use-collapsed-group'

type SidebarGroupProps = {
  title: string
  count?: number
  action?: ReactNode
  children: ReactNode
}

export function SidebarGroup({ title, count, action, children }: SidebarGroupProps) {
  const { isCollapsed, toggleCollapsed } = useCollapsedGroup(title)
  return (
    <section className="flex flex-col">
      <div className="mx-1.5 mt-2 mb-0.5 flex items-center gap-0.5">
      <button
        type="button"
        aria-expanded={!isCollapsed}
        onClick={toggleCollapsed}
        className="group flex h-7 min-w-0 flex-1 items-center gap-1 rounded-md px-1.5 text-[11px] font-semibold tracking-wider text-text-faint uppercase hover:bg-surface-hover hover:text-text-muted"
      >
        <ChevronRight size={13} strokeWidth={ICON_STROKE_WIDTH} className={`transition-transform duration-150 ${isCollapsed ? '' : 'rotate-90'}`} />
        <span className="flex-1 text-left">{title}</span>
        {count !== undefined && <span className="font-mono text-[10.5px] font-medium tracking-normal opacity-0 group-hover:opacity-100">{count}</span>}
      </button>
      {action}
      </div>
      {!isCollapsed && children}
    </section>
  )
}
