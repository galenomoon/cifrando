import { useEffect } from 'react'

const NEXT_KEYS = ['ArrowRight', 'ArrowDown', 'PageDown', ' ']
const PREVIOUS_KEYS = ['ArrowLeft', 'ArrowUp', 'PageUp']

export function useStageKeyboard(onStep: (direction: 1 | -1) => void, onExit: () => void) {
  useEffect(() => {
    function handleStageKey(event: KeyboardEvent) {
      if (NEXT_KEYS.includes(event.key)) {
        event.preventDefault()
        return onStep(1)
      }
      if (PREVIOUS_KEYS.includes(event.key)) {
        event.preventDefault()
        return onStep(-1)
      }
      if (event.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', handleStageKey)
    return () => window.removeEventListener('keydown', handleStageKey)
  }, [onStep, onExit])
}
