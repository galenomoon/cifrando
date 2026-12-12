import { useLocation, useNavigate } from 'react-router'
import { deleteSetlist } from '../database/setlists-repository'
import { closeTabsMatching } from '../stores/open-tabs-store'

export function useDeleteSetlist() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return async function deleteSetlistAndLeave(setlistId: string) {
    const setlistPath = `/repertorios/${setlistId}`
    await deleteSetlist(setlistId)
    closeTabsMatching(tab => tab.path.startsWith(setlistPath))
    if (!pathname.startsWith(setlistPath)) return
    navigate('/repertorios', { replace: true })
  }
}
