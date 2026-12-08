import { useLayoutEffect, useState } from 'react'
import type { RefObject } from 'react'

export type StageFit = {
  fontSize: number
  columnCount: number
  needsScroll: boolean
}

const LARGEST_FONT_SIZE = 34
const SMALLEST_FONT_SIZE = 14
const SMALLEST_BIASED_FONT_SIZE = 12
const SCROLL_FALLBACK_FONT_SIZE = 16
const OVERFLOW_TOLERANCE = 1

function listColumnOptions(width: number) {
  if (width > 900) return [1, 2, 3]
  if (width > 560) return [1, 2]
  return [1]
}

function fitsWithoutScroll(element: HTMLElement) {
  return element.scrollHeight <= element.clientHeight + OVERFLOW_TOLERANCE && element.scrollWidth <= element.clientWidth + OVERFLOW_TOLERANCE
}

function measureBestFit(element: HTMLElement): StageFit {
  const columnOptions = listColumnOptions(element.clientWidth)
  for (let fontSize = LARGEST_FONT_SIZE; fontSize >= SMALLEST_FONT_SIZE; fontSize--) {
    for (const columnCount of columnOptions) {
      element.style.fontSize = `${fontSize}px`
      element.style.columnCount = String(columnCount)
      if (fitsWithoutScroll(element)) return { fontSize, columnCount, needsScroll: false }
    }
  }
  return { fontSize: SCROLL_FALLBACK_FONT_SIZE, columnCount: columnOptions[columnOptions.length - 1], needsScroll: true }
}

export function useStageFit(sheetRef: RefObject<HTMLElement | null>, contentKey: string, fontBias: number): StageFit {
  const [measuredFit, setMeasuredFit] = useState<StageFit>({ fontSize: SCROLL_FALLBACK_FONT_SIZE, columnCount: 1, needsScroll: false })

  useLayoutEffect(() => {
    const element = sheetRef.current
    if (!element) return
    const measure = () => setMeasuredFit(measureBestFit(element))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element.parentElement ?? element)
    return () => observer.disconnect()
  }, [sheetRef, contentKey])

  return {
    ...measuredFit,
    fontSize: Math.max(SMALLEST_BIASED_FONT_SIZE, measuredFit.fontSize + fontBias),
    needsScroll: measuredFit.needsScroll || fontBias > 0,
  }
}
