import { useLocation, useNavigate } from 'react-router'
import { useOpenTabs } from '../hooks/use-open-tabs'
import { closeTab } from '../stores/open-tabs-store'
import { TabBarItem } from './tab-bar-item'

export function TabBar() {
  const tabs = useOpenTabs()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  if (tabs.length === 0) return null

  function closeAndMoveToNeighbor(key: string, path: string) {
    const neighborPath = closeTab(key)
    if (path !== pathname) return
    navigate(neighborPath ?? '/', { replace: true })
  }

  return (
    <nav aria-label="Abas abertas" className="hidden h-[38px] shrink-0 overflow-x-auto border-b border-border bg-surface-secondary [scrollbar-width:none] md:flex">
      {tabs.map(tab => (
        <TabBarItem key={tab.key} tab={tab} isActive={tab.path === pathname} onClose={() => closeAndMoveToNeighbor(tab.key, tab.path)} />
      ))}
    </nav>
  )
}
