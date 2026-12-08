import { useEffect, useRef } from 'react'

const PIXELS_PER_MILLISECOND_AT_NORMAL_SPEED = 0.025
const BOTTOM_TOLERANCE = 2

function hasReachedBottom(container: HTMLElement) {
  return container.scrollTop + container.clientHeight >= container.scrollHeight - BOTTOM_TOLERANCE
}

export function useScrollAnimation(findContainer: () => HTMLElement | null, isActive: boolean, speed: number, onStop: () => void) {
  const speedRef = useRef(speed)
  const onStopRef = useRef(onStop)
  const findContainerRef = useRef(findContainer)

  useEffect(() => {
    speedRef.current = speed
    onStopRef.current = onStop
    findContainerRef.current = findContainer
  })

  useEffect(() => {
    const container = findContainerRef.current()
    if (!isActive || !container) return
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
      if (hasReachedBottom(container)) return onStopRef.current()
      animationFrame = requestAnimationFrame(advanceScroll)
    }

    function stopOnManualScroll() {
      onStopRef.current()
    }

    animationFrame = requestAnimationFrame(advanceScroll)
    container.addEventListener('wheel', stopOnManualScroll, { passive: true })
    container.addEventListener('touchstart', stopOnManualScroll, { passive: true })
    return () => {
      cancelAnimationFrame(animationFrame)
      container.removeEventListener('wheel', stopOnManualScroll)
      container.removeEventListener('touchstart', stopOnManualScroll)
    }
  }, [isActive])
}
