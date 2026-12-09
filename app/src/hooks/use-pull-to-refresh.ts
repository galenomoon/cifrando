import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { refreshCurrentPage } from '../stores/page-refresh-store'
import { PULL_REFRESH_THRESHOLD_PX, computePullDistance } from '../utils/compute-pull-distance'
import { playHapticTap } from '../utils/haptic-tap'

type PullGesture = {
  startX: number
  startY: number
  isPulling: boolean
  isPastThreshold: boolean
}

const GESTURE_SLOP_PX = 8
const REFRESH_FEEDBACK_MS = 700
const IGNORED_TARGETS_SELECTOR = '[role="dialog"], [data-no-pull-refresh]'

function canStartGesture(container: HTMLElement, event: TouchEvent) {
  if (event.touches.length !== 1 || container.scrollTop > 0) return false
  return !(event.target instanceof Element && event.target.closest(IGNORED_TARGETS_SELECTOR))
}

export function usePullToRefresh(containerRef: RefObject<HTMLElement | null>) {
  const [pullDistance, setPullDistance] = useState(0)
  const [isRefreshing, setIsRefreshing] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let gesture: PullGesture | null = null
    let feedbackTimer: ReturnType<typeof setTimeout> | undefined

    function startGesture(event: TouchEvent) {
      if (feedbackTimer || !canStartGesture(container!, event)) return
      gesture = { startX: event.touches[0].clientX, startY: event.touches[0].clientY, isPulling: false, isPastThreshold: false }
    }

    function trackGesture(event: TouchEvent) {
      if (!gesture) return
      const verticalDrag = event.touches[0].clientY - gesture.startY
      const horizontalDrag = Math.abs(event.touches[0].clientX - gesture.startX)
      if (!gesture.isPulling && Math.max(verticalDrag, horizontalDrag) < GESTURE_SLOP_PX) return
      if (!gesture.isPulling && verticalDrag <= horizontalDrag) {
        gesture = null
        return
      }
      gesture.isPulling = true
      event.preventDefault()
      const distance = computePullDistance(verticalDrag)
      const isPastThreshold = distance >= PULL_REFRESH_THRESHOLD_PX
      if (isPastThreshold && !gesture.isPastThreshold) playHapticTap()
      gesture.isPastThreshold = isPastThreshold
      setPullDistance(distance)
    }

    function finishGesture() {
      const shouldRefresh = gesture?.isPastThreshold ?? false
      gesture = null
      if (!shouldRefresh) return setPullDistance(0)
      setIsRefreshing(true)
      setPullDistance(PULL_REFRESH_THRESHOLD_PX)
      refreshCurrentPage()
      feedbackTimer = setTimeout(() => {
        feedbackTimer = undefined
        setIsRefreshing(false)
        setPullDistance(0)
      }, REFRESH_FEEDBACK_MS)
    }

    container.addEventListener('touchstart', startGesture, { passive: true })
    container.addEventListener('touchmove', trackGesture, { passive: false })
    container.addEventListener('touchend', finishGesture)
    container.addEventListener('touchcancel', finishGesture)
    return () => {
      clearTimeout(feedbackTimer)
      container.removeEventListener('touchstart', startGesture)
      container.removeEventListener('touchmove', trackGesture)
      container.removeEventListener('touchend', finishGesture)
      container.removeEventListener('touchcancel', finishGesture)
    }
  }, [containerRef])

  return { pullDistance, isRefreshing }
}
