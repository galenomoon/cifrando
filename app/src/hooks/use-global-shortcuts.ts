import { useEffect } from 'react'
import { useNavigate } from 'react-router'

export function useGlobalShortcuts() {
  const navigate = useNavigate()

  useEffect(() => {
    function handleSearchShortcut(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey)) return
      if (event.key.toLowerCase() !== 'k') return
      event.preventDefault()
      navigate('/buscar')
    }

    window.addEventListener('keydown', handleSearchShortcut)
    return () => window.removeEventListener('keydown', handleSearchShortcut)
  }, [navigate])
}
