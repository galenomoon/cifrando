import { useLocation, useNavigate } from 'react-router'
import { closeTab } from '../stores/open-tabs-store'

export function useCloseTab() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  return function closeAndMoveToNeighbor(key: string, path: string) {
    const neighborPath = closeTab(key)
    if (path !== pathname) return
    navigate(neighborPath ?? '/', { replace: true })
  }
}
