import { useRef } from 'react'
import type { PointerEvent } from 'react'

const SWIPE_DISTANCE = 50
const SWIPE_DOMINANCE = 1.4
const TAP_TOLERANCE = 10
const EDGE_ZONE_RATIO = 0.3

type StagePointerOptions = {
  isBreak: boolean
  hasOpenPanel: boolean
  onStep: (direction: 1 | -1) => void
  onClosePanels: () => void
  onCenterTap: () => void
}

type PointerStart = {
  x: number
  y: number
}

function describeTap(start: PointerStart, bounds: DOMRect, isBreak: boolean): 1 | -1 | null {
  if (isBreak) return 1
  const relativeX = (start.x - bounds.left) / bounds.width
  if (relativeX < EDGE_ZONE_RATIO) return -1
  if (relativeX > 1 - EDGE_ZONE_RATIO) return 1
  return null
}

export function useStagePointer({ isBreak, hasOpenPanel, onStep, onClosePanels, onCenterTap }: StagePointerOptions) {
  const pointerStart = useRef<PointerStart | null>(null)

  function startPointer(event: PointerEvent<HTMLElement>) {
    pointerStart.current = { x: event.clientX, y: event.clientY }
  }

  function finishPointer(event: PointerEvent<HTMLElement>) {
    const start = pointerStart.current
    pointerStart.current = null
    if (!start) return
    if (hasOpenPanel) return onClosePanels()
    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.abs(deltaX) > SWIPE_DISTANCE && Math.abs(deltaX) > Math.abs(deltaY) * SWIPE_DOMINANCE) return onStep(deltaX < 0 ? 1 : -1)
    if (Math.abs(deltaX) > TAP_TOLERANCE || Math.abs(deltaY) > TAP_TOLERANCE) return
    const tapDirection = describeTap(start, event.currentTarget.getBoundingClientRect(), isBreak)
    if (tapDirection) return onStep(tapDirection)
    onCenterTap()
  }

  return { onPointerDown: startPointer, onPointerUp: finishPointer }
}
