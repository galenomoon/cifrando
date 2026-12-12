import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computeSheetLayout, useSheetLayout } from './use-sheet-layout'

describe('computeSheetLayout', () => {
  it('no celular encolhe a letra até a linha mais longa caber, sem rolar para o lado', () => {
    expect(computeSheetLayout(358, 15, 'one', 45)).toEqual({ columnCount: 1, fontSize: 13 })
  })

  it('não passa de 12px: o que ainda não couber quebra a linha', () => {
    expect(computeSheetLayout(358, 15, 'one', 90)).toEqual({ columnCount: 1, fontSize: 12 })
  })

  it('mantém o tamanho escolhido quando tudo cabe', () => {
    expect(computeSheetLayout(900, 15, 'one', 45)).toEqual({ columnCount: 1, fontSize: 15 })
  })

  it('2 colunas só quando há largura para elas', () => {
    expect(computeSheetLayout(1200, 15, 'two', 45).columnCount).toBe(2)
    expect(computeSheetLayout(390, 15, 'two', 45).columnCount).toBe(1)
  })

  it('auto usa 2 colunas só se a linha mais longa cabe na meia largura sem encolher', () => {
    expect(computeSheetLayout(1200, 15, 'auto', 50)).toEqual({ columnCount: 2, fontSize: 15 })
    expect(computeSheetLayout(1200, 15, 'auto', 80).columnCount).toBe(1)
  })
})

describe('useSheetLayout', () => {
  let notifyResize: (entries: Array<{ contentRect: { width: number } }>) => void = () => undefined

  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: typeof notifyResize) {
          notifyResize = callback
        }
        observe() {}
        disconnect() {}
      }
    )
  })

  afterEach(() => vi.unstubAllGlobals())

  it('recalcula as colunas quando a tela muda de largura', () => {
    const container = document.createElement('div')
    Object.defineProperty(container, 'clientWidth', { configurable: true, value: 390 })
    const containerRef = { current: container }
    const { result } = renderHook(() => useSheetLayout(containerRef, 15, 'two', 45))
    expect(result.current.columnCount).toBe(1)
    act(() => notifyResize([{ contentRect: { width: 1200 } }]))
    expect(result.current.columnCount).toBe(2)
  })

  it('antes de medir a tela respeita a escolha de colunas', () => {
    const containerRef = { current: null }
    expect(renderHook(() => useSheetLayout(containerRef, 15, 'two', 45)).result.current).toEqual({ columnCount: 2, fontSize: 15 })
    expect(renderHook(() => useSheetLayout(containerRef, 15, 'auto', 45)).result.current).toEqual({ columnCount: 1, fontSize: 15 })
  })
})
