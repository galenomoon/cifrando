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
const SCROLL_FONT_SIZE = 18
const OVERFLOW_TOLERANCE = 1
const SCROLL_FIT: StageFit = { fontSize: SCROLL_FONT_SIZE, columnCount: 1, needsScroll: true }

function listColumnOptions(width: number) {
  if (width > 900) return [1, 2, 3]
  if (width > 560) return [1, 2]
  return [1]
}

function fitsWithoutScroll(element: HTMLElement) {
  return element.scrollHeight <= element.clientHeight + OVERFLOW_TOLERANCE && element.scrollWidth <= element.clientWidth + OVERFLOW_TOLERANCE
}

function searchBestFit(element: HTMLElement): StageFit {
  element.style.height = '100%'
  const columnOptions = listColumnOptions(element.clientWidth)
  for (let fontSize = LARGEST_FONT_SIZE; fontSize >= SMALLEST_FONT_SIZE; fontSize--) {
    for (const columnCount of columnOptions) {
      element.style.fontSize = `${fontSize}px`
      element.style.columnCount = String(columnCount)
      if (fitsWithoutScroll(element)) return { fontSize, columnCount, needsScroll: false }
    }
  }
  return SCROLL_FIT
}

function measureBestFit(element: HTMLElement): StageFit {
  const { fontSize, columnCount, height } = element.style
  const bestFit = searchBestFit(element)
  Object.assign(element.style, { fontSize, columnCount, height })
  return bestFit
}

function isSameFit(first: StageFit, second: StageFit) {
  return first.fontSize === second.fontSize && first.columnCount === second.columnCount && first.needsScroll === second.needsScroll
}

function applyFontBias(measuredFit: StageFit, fontBias: number): StageFit {
  if (measuredFit.needsScroll || fontBias > 0) {
    const baseFontSize = measuredFit.needsScroll ? SCROLL_FONT_SIZE : measuredFit.fontSize
    return { ...SCROLL_FIT, fontSize: Math.max(SMALLEST_BIASED_FONT_SIZE, baseFontSize + fontBias) }
  }
  return { ...measuredFit, fontSize: Math.max(SMALLEST_BIASED_FONT_SIZE, measuredFit.fontSize + fontBias) }
}

export function useStageFit(sheetRef: RefObject<HTMLElement | null>, contentKey: string, fontBias: number): StageFit {
  const [measuredFit, setMeasuredFit] = useState<StageFit>({ fontSize: SCROLL_FONT_SIZE, columnCount: 1, needsScroll: false })

  useLayoutEffect(() => {
    const element = sheetRef.current
    const container = element?.parentElement
    if (!element || !container) return
    const measure = () => {
      const nextFit = measureBestFit(element)
      setMeasuredFit(currentFit => (isSameFit(currentFit, nextFit) ? currentFit : nextFit))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    document.fonts?.addEventListener('loadingdone', measure)
    document.fonts?.ready.then(measure)
    return () => {
      observer.disconnect()
      document.fonts?.removeEventListener('loadingdone', measure)
    }
  }, [sheetRef, contentKey])

  return applyFontBias(measuredFit, fontBias)
}
