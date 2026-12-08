import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useStageFit } from './use-stage-fit'

type LayoutRule = (element: HTMLElement) => { scrollWidth: number; scrollHeight: number }

function createSheetWithLayout(width: number, height: number, layout: LayoutRule) {
  const container = document.createElement('div')
  const sheet = document.createElement('div')
  container.appendChild(sheet)
  Object.defineProperty(sheet, 'clientWidth', { get: () => width })
  Object.defineProperty(sheet, 'clientHeight', { get: () => height })
  Object.defineProperty(sheet, 'scrollWidth', { get: () => layout(sheet).scrollWidth })
  Object.defineProperty(sheet, 'scrollHeight', { get: () => layout(sheet).scrollHeight })
  return sheet
}

function readFontSize(element: HTMLElement) {
  return Number.parseInt(element.style.fontSize, 10)
}

describe('useStageFit', () => {
  it('escolhe a maior letra que cabe sem rolar', () => {
    const sheet = createSheetWithLayout(400, 600, element => ({ scrollWidth: 400, scrollHeight: readFontSize(element) * 30 }))
    const sheetRef = { current: sheet }
    const { result } = renderHook(() => useStageFit(sheetRef, 'musica', 0))
    expect(result.current).toEqual({ fontSize: 20, columnCount: 1, needsScroll: false })
  })

  it('usa mais colunas em tela larga quando ajuda a caber', () => {
    const sheet = createSheetWithLayout(1200, 600, element => {
      const columns = Number(element.style.columnCount)
      return { scrollWidth: 1200, scrollHeight: (readFontSize(element) * 90) / columns }
    })
    const sheetRef = { current: sheet }
    const { result } = renderHook(() => useStageFit(sheetRef, 'musica', 0))
    expect(result.current.columnCount).toBe(3)
    expect(result.current.needsScroll).toBe(false)
  })

  it('cai para uma coluna rolando quando nada cabe', () => {
    const sheet = createSheetWithLayout(1200, 600, () => ({ scrollWidth: 5000, scrollHeight: 5000 }))
    const sheetRef = { current: sheet }
    const { result } = renderHook(() => useStageFit(sheetRef, 'musica', 0))
    expect(result.current).toEqual({ fontSize: 18, columnCount: 1, needsScroll: true })
  })

  it('aumentar a letra passa a rolar e diminuir mantém o encaixe', () => {
    const sheet = createSheetWithLayout(400, 600, element => ({ scrollWidth: 400, scrollHeight: readFontSize(element) * 30 }))
    const sheetRef = { current: sheet }
    const bigger = renderHook(() => useStageFit(sheetRef, 'musica', 2))
    expect(bigger.result.current).toEqual({ fontSize: 22, columnCount: 1, needsScroll: true })
    const smaller = renderHook(() => useStageFit(sheetRef, 'musica', -2))
    expect(smaller.result.current).toEqual({ fontSize: 18, columnCount: 1, needsScroll: false })
  })
})

describe('medição do palco', () => {
  it('devolve o estilo do elemento como estava depois de medir', () => {
    const sheet = createSheetWithLayout(400, 600, () => ({ scrollWidth: 5000, scrollHeight: 5000 }))
    sheet.style.fontSize = '18px'
    sheet.style.columnCount = '1'
    sheet.style.height = 'auto'
    const sheetRef = { current: sheet }
    renderHook(() => useStageFit(sheetRef, 'musica', 0))
    expect(sheet.style.fontSize).toBe('18px')
    expect(sheet.style.columnCount).toBe('1')
    expect(sheet.style.height).toBe('auto')
  })
})
