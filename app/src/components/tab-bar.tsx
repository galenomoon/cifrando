import { useLocation } from 'react-router'
import { useCloseTab } from '../hooks/use-close-tab'
import { useOpenTabs } from '../hooks/use-open-tabs'
import { TabBarItem } from './tab-bar-item'

export function TabBar() {
  const tabs = useOpenTabs()
  const { pathname } = useLocation()
  const closeAndMoveToNeighbor = useCloseTab()
  if (tabs.length === 0) return null

  return (
    <nav aria-label="Abas abertas" className="hidden h-[38px] shrink-0 overflow-x-auto border-b border-border bg-surface-secondary [scrollbar-width:none] md:flex">
      {tabs.map(tab => (
        <TabBarItem key={tab.key} tab={tab} isActive={tab.path === pathname} onClose={() => closeAndMoveToNeighbor(tab.key, tab.path)} />
      ))}
    </nav>
  )
}
