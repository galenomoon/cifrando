import { useLayoutEffect, useState } from 'react'
import type { RefObject } from 'react'

export type StageFit = {
  fontSize: number
  columnCount: number
  needsScroll: boolean
}

const STAGE_FONT_SIZE = 22
const SMALLEST_FONT_SIZE = 12
const NARROWEST_TWO_COLUMN_WIDTH = 560
const OVERFLOW_TOLERANCE = 1

function resolveStageFontSize(fontBias: number) {
  return Math.max(SMALLEST_FONT_SIZE, STAGE_FONT_SIZE + fontBias)
}

function hasHorizontalOverflow(element: HTMLElement) {
  return [...element.children].some(child => child.scrollWidth > child.clientWidth + OVERFLOW_TOLERANCE)
}

function measureColumnCount(element: HTMLElement, fontSize: number) {
  if (element.clientWidth < NARROWEST_TWO_COLUMN_WIDTH) return 1
  const { fontSize: previousFontSize, columnCount: previousColumnCount } = element.style
  element.style.fontSize = `${fontSize}px`
  element.style.columnCount = '2'
  const columnCount = hasHorizontalOverflow(element) ? 1 : 2
  Object.assign(element.style, { fontSize: previousFontSize, columnCount: previousColumnCount })
  return columnCount
}

function isSameFit(first: StageFit, second: StageFit) {
  return first.fontSize === second.fontSize && first.columnCount === second.columnCount && first.needsScroll === second.needsScroll
}

export function useStageFit(sheetRef: RefObject<HTMLElement | null>, contentKey: string, fontBias: number): StageFit {
  const fontSize = resolveStageFontSize(fontBias)
  const [fit, setFit] = useState<StageFit>({ fontSize, columnCount: 1, needsScroll: false })

  useLayoutEffect(() => {
    const element = sheetRef.current
    const container = element?.parentElement
    if (!element || !container) return
    const measure = () => {
      const columnCount = measureColumnCount(element, fontSize)
      const needsScroll = element.scrollHeight > container.clientHeight + OVERFLOW_TOLERANCE
      const nextFit = { fontSize, columnCount, needsScroll }
      setFit(currentFit => (isSameFit(currentFit, nextFit) ? currentFit : nextFit))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    observer.observe(element)
    document.fonts?.addEventListener('loadingdone', measure)
    document.fonts?.ready.then(measure)
    return () => {
      observer.disconnect()
      document.fonts?.removeEventListener('loadingdone', measure)
    }
  }, [sheetRef, contentKey, fontSize])

  return fit
}
