import { useEffect } from 'react'
import { useNavigate } from 'react-router'

function isTypingTarget(target: EventTarget | null) {
  return target instanceof HTMLElement && Boolean(target.closest('input, textarea, [contenteditable="true"]'))
}

export function usePageKeyNavigation(previousPath: string | null, nextPath: string | null) {
  const navigate = useNavigate()

  useEffect(() => {
    function navigateWithPageKeys(event: KeyboardEvent) {
      if (isTypingTarget(event.target)) return
      const targetPath = event.key === 'PageDown' ? nextPath : event.key === 'PageUp' ? previousPath : null
      if (!targetPath) return
      event.preventDefault()
      navigate(targetPath, { replace: true })
    }
    window.addEventListener('keydown', navigateWithPageKeys)
    return () => window.removeEventListener('keydown', navigateWithPageKeys)
  }, [navigate, previousPath, nextPath])
}
