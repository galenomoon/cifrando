import { useLayoutEffect, useState } from 'react'
import type { RefObject } from 'react'

const OVERFLOW_TOLERANCE = 1

export function useVerticalOverflow(scrollContainerRef: RefObject<HTMLElement | null>, contentKey: string) {
  const [hasOverflow, setHasOverflow] = useState(false)

  useLayoutEffect(() => {
    const container = scrollContainerRef.current
    const content = container?.firstElementChild
    if (!container || !content) return
    const measure = () => setHasOverflow(container.scrollHeight > container.clientHeight + OVERFLOW_TOLERANCE)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    observer.observe(content)
    return () => observer.disconnect()
  }, [scrollContainerRef, contentKey])

  return hasOverflow
}
