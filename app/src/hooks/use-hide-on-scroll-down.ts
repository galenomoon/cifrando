import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { findScrollContainer } from '../utils/find-scroll-container'

const DIRECTION_THRESHOLD_PIXELS = 8
const ALWAYS_VISIBLE_ZONE_PIXELS = 160

export function useHideOnScrollDown(anchorRef: RefObject<HTMLElement | null>) {
  const [isHidden, setIsHidden] = useState(false)

  useEffect(() => {
    const container = findScrollContainer(anchorRef.current)
    if (!container) return
    const scrollContainer = container
    let lastScrollTop = scrollContainer.scrollTop

    function updateVisibilityFromDirection() {
      const scrollTop = scrollContainer.scrollTop
      const scrolledDistance = scrollTop - lastScrollTop
      if (Math.abs(scrolledDistance) < DIRECTION_THRESHOLD_PIXELS) return
      lastScrollTop = scrollTop
      setIsHidden(scrolledDistance > 0 && scrollTop > ALWAYS_VISIBLE_ZONE_PIXELS)
    }

    scrollContainer.addEventListener('scroll', updateVisibilityFromDirection, { passive: true })
    return () => scrollContainer.removeEventListener('scroll', updateVisibilityFromDirection)
  }, [anchorRef])

  return isHidden
}
