import { useCallback, useEffect, useState } from 'react'

export const STAGE_CHROME_HIDE_DELAY_MILLISECONDS = 4000

export function useIdleReveal(isPinned: boolean, revealKey: unknown) {
  const [isRevealed, setIsRevealed] = useState(true)
  const [revealCount, setRevealCount] = useState(0)
  const [lastRevealKey, setLastRevealKey] = useState(revealKey)

  const reveal = useCallback(() => {
    setIsRevealed(true)
    setRevealCount(count => count + 1)
  }, [])

  if (revealKey !== lastRevealKey) {
    setLastRevealKey(revealKey)
    reveal()
  }

  useEffect(() => {
    if (isPinned || !isRevealed) return
    const hideTimer = window.setTimeout(() => setIsRevealed(false), STAGE_CHROME_HIDE_DELAY_MILLISECONDS)
    return () => window.clearTimeout(hideTimer)
  }, [isPinned, isRevealed, revealCount])

  const toggleReveal = useCallback(() => {
    if (isRevealed) return setIsRevealed(false)
    reveal()
  }, [isRevealed, reveal])

  return { isRevealed: isRevealed || isPinned, toggleReveal }
}
