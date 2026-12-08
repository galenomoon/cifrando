import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { openTab } from '../stores/open-tabs-store'

export function useRegisterTab(title: string | null, stableKey?: string) {
  const { pathname } = useLocation()
  const key = stableKey ?? pathname

  useEffect(() => {
    if (!title) return
    openTab({ key, path: pathname, title })
  }, [key, pathname, title])
}
