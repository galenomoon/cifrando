import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { closeTab, readOpenTabs } from '../stores/open-tabs-store'

function isCloseTabShortcut(event: KeyboardEvent) {
  if (!(event.metaKey || event.ctrlKey)) return false
  if (event.shiftKey || event.altKey) return false
  return event.key.toLowerCase() === 'w'
}

export function useCloseTab() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  function closeAndMoveToNeighbor(key: string, path: string) {
    const neighborPath = closeTab(key)
    if (path !== pathname) return
    navigate(neighborPath ?? '/', { replace: true })
  }

  useEffect(() => {
    function closeActiveTabOnShortcut(event: KeyboardEvent) {
      if (!isCloseTabShortcut(event)) return
      const activeTab = readOpenTabs().find(tab => tab.path === pathname)
      if (!activeTab) return
      event.preventDefault()
      const neighborPath = closeTab(activeTab.key)
      navigate(neighborPath ?? '/', { replace: true })
    }
    window.addEventListener('keydown', closeActiveTabOnShortcut)
    return () => window.removeEventListener('keydown', closeActiveTabOnShortcut)
  }, [pathname, navigate])

  return closeAndMoveToNeighbor
}
