import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import type { ColumnMode } from '../database/song-preference'

const MONO_CHARACTER_WIDTH_RATIO = 0.6
const COLUMN_GAP_PIXELS = 56
const MINIMUM_COLUMN_CHARACTERS = 40
const SMALLEST_FITTED_FONT_SIZE = 12

export type SheetLayout = {
  columnCount: number
  fontSize: number
}

function measureCharacterCapacity(width: number, fontSize: number) {
  return width / (fontSize * MONO_CHARACTER_WIDTH_RATIO)
}

function chooseColumnCount(width: number, fontSize: number, mode: ColumnMode, longestLineLength: number) {
  if (mode === 'one') return 1
  const columnWidth = (width - COLUMN_GAP_PIXELS) / 2
  const neededCharacters = mode === 'two' ? MINIMUM_COLUMN_CHARACTERS : Math.max(longestLineLength, MINIMUM_COLUMN_CHARACTERS)
  const smallestUsableFont = mode === 'two' ? SMALLEST_FITTED_FONT_SIZE : fontSize
  return measureCharacterCapacity(columnWidth, smallestUsableFont) >= neededCharacters ? 2 : 1
}

export function computeSheetLayout(width: number, fontSize: number, mode: ColumnMode, longestLineLength: number): SheetLayout {
  if (width <= 0 || longestLineLength === 0) return { columnCount: mode === 'two' ? 2 : 1, fontSize }
  const columnCount = chooseColumnCount(width, fontSize, mode, longestLineLength)
  const columnWidth = columnCount === 2 ? (width - COLUMN_GAP_PIXELS) / 2 : width
  const fittingFontSize = Math.floor(columnWidth / (longestLineLength * MONO_CHARACTER_WIDTH_RATIO))
  return { columnCount, fontSize: Math.max(SMALLEST_FITTED_FONT_SIZE, Math.min(fontSize, fittingFontSize)) }
}

export function useSheetLayout(containerRef: RefObject<HTMLElement | null>, fontSize: number, mode: ColumnMode, longestLineLength: number): SheetLayout {
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    setContainerWidth(container.clientWidth)
    const observer = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width))
    observer.observe(container)
    return () => observer.disconnect()
  }, [containerRef])

  return computeSheetLayout(containerWidth, fontSize, mode, longestLineLength)
}
