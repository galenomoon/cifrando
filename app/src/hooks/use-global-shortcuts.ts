import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { refreshCurrentPage } from '../stores/page-refresh-store'
import { toggleSidebarVisibility } from '../stores/sidebar-visibility-store'
import { showToast } from '../stores/toast-store'
import { isRefreshShortcut } from '../utils/is-refresh-shortcut'
import { isSidebarShortcut } from '../utils/is-sidebar-shortcut'

export function useGlobalShortcuts() {
  const navigate = useNavigate()

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (isRefreshShortcut(event)) {
        event.preventDefault()
        refreshCurrentPage()
        showToast('Página atualizada')
        return
      }
      if (!(event.metaKey || event.ctrlKey)) return
      if (isSidebarShortcut(event)) {
        event.preventDefault()
        toggleSidebarVisibility()
        return
      }
      if (event.key.toLowerCase() !== 'k') return
      event.preventDefault()
      navigate('/buscar')
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [navigate])
}
