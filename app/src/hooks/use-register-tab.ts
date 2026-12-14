import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { closeTabsMatching, openTab } from '../stores/open-tabs-store'

export function useRegisterTab(title: string | null, stableKey?: string) {
  const { pathname, search } = useLocation()
  const key = stableKey ?? pathname

  useEffect(() => {
    if (title === null) return closeTabsMatching(tab => tab.key === key)
    openTab({ key, path: pathname, title, search })
  }, [key, pathname, search, title])
}
