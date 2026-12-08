import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { ColumnMode } from '../database/song-preference'
import { useSheetColumnCount } from './use-sheet-column-count'

let reportedWidth = 0

class ResizeObserverReportingWidth {
  callback: ResizeObserverCallback
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback
  }
  observe() {
    this.callback([{ contentRect: { width: reportedWidth } } as ResizeObserverEntry], this as unknown as ResizeObserver)
  }
  disconnect() {}
  unobserve() {}
}

function computeColumnCount(width: number, mode: ColumnMode, longestLineLength = 30) {
  reportedWidth = width
  const ref = { current: document.createElement('div') }
  const { result } = renderHook(() => useSheetColumnCount(ref, 15, mode, longestLineLength))
  return result.current
}

describe('useSheetColumnCount', () => {
  const originalResizeObserver = globalThis.ResizeObserver
  globalThis.ResizeObserver = ResizeObserverReportingWidth as unknown as typeof ResizeObserver
  afterEach(() => {
    reportedWidth = 0
  })

  it('uma coluna quando escolhida', () => {
    expect(computeColumnCount(2000, 'one')).toBe(1)
  })

  it('duas colunas escolhidas quando cabem 40 caracteres em cada', () => {
    expect(computeColumnCount(800, 'two')).toBe(2)
  })

  it('duas colunas escolhidas caem para uma no celular', () => {
    expect(computeColumnCount(360, 'two')).toBe(1)
  })

  it('automático só usa duas colunas se a linha mais longa couber', () => {
    expect(computeColumnCount(900, 'auto', 70)).toBe(1)
    expect(computeColumnCount(1400, 'auto', 70)).toBe(2)
  })

  it('restaura o observer original', () => {
    globalThis.ResizeObserver = originalResizeObserver
    expect(globalThis.ResizeObserver).toBe(originalResizeObserver)
  })
})
