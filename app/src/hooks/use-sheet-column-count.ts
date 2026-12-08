import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import type { ColumnMode } from '../database/song-preference'

const MONO_CHARACTER_WIDTH_RATIO = 0.6
const COLUMN_GAP_PIXELS = 56
const MINIMUM_COLUMN_CHARACTERS = 40

export function useSheetColumnCount(
  containerRef: RefObject<HTMLElement | null>,
  fontSize: number,
  mode: ColumnMode,
  longestLineLength: number,
) {
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container || mode === 'one') return
    const observer = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width))
    observer.observe(container)
    return () => observer.disconnect()
  }, [containerRef, mode])

  if (mode === 'one') return 1
  const columnCharacters = mode === 'two' ? MINIMUM_COLUMN_CHARACTERS : Math.max(longestLineLength, MINIMUM_COLUMN_CHARACTERS)
  const widthForTwoColumns = 2 * columnCharacters * fontSize * MONO_CHARACTER_WIDTH_RATIO + COLUMN_GAP_PIXELS
  if (containerWidth >= widthForTwoColumns) return 2
  return 1
}
