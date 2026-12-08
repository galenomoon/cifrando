import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

const PIXELS_PER_MILLISECOND_AT_NORMAL_SPEED = 0.025
const BOTTOM_TOLERANCE = 2

function findScrollContainer(element: HTMLElement | null) {
  return element?.closest<HTMLElement>('[data-scroll-container]') ?? null
}

function hasReachedBottom(container: HTMLElement) {
  return container.scrollTop + container.clientHeight >= container.scrollHeight - BOTTOM_TOLERANCE
}

export function useAutoScroll(anchorRef: RefObject<HTMLElement | null>, speed: number) {
  const [isScrolling, setIsScrolling] = useState(false)
  const speedRef = useRef(speed)

  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  useEffect(() => {
    const container = findScrollContainer(anchorRef.current)
    if (!isScrolling || !container) return
    let animationFrame = 0
    let previousTime = performance.now()
    let accumulatedOffset = 0

    function advanceScroll(currentTime: number) {
      if (!container) return
      accumulatedOffset += speedRef.current * (currentTime - previousTime) * PIXELS_PER_MILLISECOND_AT_NORMAL_SPEED
      previousTime = currentTime
      const wholePixels = Math.floor(accumulatedOffset)
      container.scrollTop += wholePixels
      accumulatedOffset -= wholePixels
      if (hasReachedBottom(container)) return setIsScrolling(false)
      animationFrame = requestAnimationFrame(advanceScroll)
    }

    function stopOnManualScroll() {
      setIsScrolling(false)
    }

    animationFrame = requestAnimationFrame(advanceScroll)
    container.addEventListener('wheel', stopOnManualScroll, { passive: true })
    container.addEventListener('touchstart', stopOnManualScroll, { passive: true })
    return () => {
      cancelAnimationFrame(animationFrame)
      container.removeEventListener('wheel', stopOnManualScroll)
      container.removeEventListener('touchstart', stopOnManualScroll)
    }
  }, [isScrolling, anchorRef])

  const toggleAutoScroll = useCallback(() => setIsScrolling(current => !current), [])

  return { isScrolling, toggleAutoScroll }
}
