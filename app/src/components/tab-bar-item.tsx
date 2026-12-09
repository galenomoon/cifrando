import { X } from 'lucide-react'
import { Link } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import type { OpenTab } from '../stores/open-tabs-store'

type TabBarItemProps = {
  tab: OpenTab
  isActive: boolean
  onClose: () => void
}

export function TabBarItem({ tab, isActive, onClose }: TabBarItemProps) {
  const stateClassName = isActive ? 'rounded-t-lg bg-surface text-text' : 'text-text-faint hover:text-text-muted'
  return (
    <div className={`mt-[5px] flex max-w-[220px] shrink-0 items-center gap-2 pr-2 pl-3.5 text-[13px] ${stateClassName}`}>
      <Link to={tab.path} aria-current={isActive ? 'page' : undefined} className="truncate">
        {tab.title}
      </Link>
      <button type="button" aria-label={`Fechar aba ${tab.title}`} title="Fechar aba (Ctrl+W)" onClick={onClose} className="grid size-5 place-items-center rounded opacity-60 hover:bg-surface-hover hover:opacity-100">
        <X size={13} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
    </div>
  )
}
