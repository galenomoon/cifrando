import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import type { ColumnMode } from '../database/song-preference'

const MONO_CHARACTER_WIDTH_RATIO = 0.6
const CHARACTERS_NEEDED_FOR_TWO_COLUMNS = 92

export function useSheetColumnCount(containerRef: RefObject<HTMLElement | null>, fontSize: number, mode: ColumnMode) {
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container || mode !== 'auto') return
    const observer = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width))
    observer.observe(container)
    return () => observer.disconnect()
  }, [containerRef, mode])

  if (mode === 'one') return 1
  if (mode === 'two') return 2
  const charactersThatFit = containerWidth / (fontSize * MONO_CHARACTER_WIDTH_RATIO)
  if (charactersThatFit >= CHARACTERS_NEEDED_FOR_TWO_COLUMNS) return 2
  return 1
}
