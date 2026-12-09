import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useStageFit } from './use-stage-fit'

type SheetLayout = {
  width: number
  containerHeight: number
  contentHeight: number
  overflowsInTwoColumns: boolean
}

function createSheet({ width, containerHeight, contentHeight, overflowsInTwoColumns }: SheetLayout) {
  const container = document.createElement('div')
  const sheet = document.createElement('div')
  const block = document.createElement('div')
  container.appendChild(sheet)
  sheet.appendChild(block)
  Object.defineProperty(container, 'clientHeight', { get: () => containerHeight })
  Object.defineProperty(sheet, 'clientWidth', { get: () => width })
  Object.defineProperty(sheet, 'scrollHeight', { get: () => contentHeight })
  Object.defineProperty(block, 'clientWidth', { get: () => (sheet.style.columnCount === '2' ? width / 2 : width) })
  Object.defineProperty(block, 'scrollWidth', { get: () => (sheet.style.columnCount === '2' && overflowsInTwoColumns ? width : width / 2) })
  return { current: sheet }
}

describe('useStageFit', () => {
  it('usa 2 colunas em tela larga quando as linhas cabem, e rola quando passa da tela', () => {
    const sheetRef = createSheet({ width: 1200, containerHeight: 600, contentHeight: 1800, overflowsInTwoColumns: false })
    const { result } = renderHook(() => useStageFit(sheetRef, 'musica', 0))
    expect(result.current).toEqual({ fontSize: 22, columnCount: 2, needsScroll: true })
  })

  it('nunca passa de 2 colunas e volta para 1 quando a linha mais longa não cabe em meia tela', () => {
    const sheetRef = createSheet({ width: 1200, containerHeight: 600, contentHeight: 400, overflowsInTwoColumns: true })
    const { result } = renderHook(() => useStageFit(sheetRef, 'musica', 0))
    expect(result.current).toEqual({ fontSize: 22, columnCount: 1, needsScroll: false })
  })

  it('em tela estreita usa 1 coluna', () => {
    const sheetRef = createSheet({ width: 390, containerHeight: 700, contentHeight: 2000, overflowsInTwoColumns: false })
    const { result } = renderHook(() => useStageFit(sheetRef, 'musica', 0))
    expect(result.current.columnCount).toBe(1)
  })

  it('o ajuste de tamanho muda a letra a partir de 22px, com mínimo de 12px', () => {
    const sheetRef = createSheet({ width: 390, containerHeight: 700, contentHeight: 400, overflowsInTwoColumns: false })
    expect(renderHook(() => useStageFit(sheetRef, 'musica', 4)).result.current.fontSize).toBe(26)
    expect(renderHook(() => useStageFit(sheetRef, 'musica', -20)).result.current.fontSize).toBe(12)
  })

  it('devolve o estilo do elemento como estava depois de medir', () => {
    const sheetRef = createSheet({ width: 1200, containerHeight: 600, contentHeight: 400, overflowsInTwoColumns: false })
    sheetRef.current.style.fontSize = '18px'
    sheetRef.current.style.columnCount = '1'
    renderHook(() => useStageFit(sheetRef, 'musica', 0))
    expect(sheetRef.current.style.fontSize).toBe('18px')
    expect(sheetRef.current.style.columnCount).toBe('1')
  })
})
