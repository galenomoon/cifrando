import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useVerticalOverflow } from './use-vertical-overflow'

let notifyResize: () => void = () => undefined
const disconnect = vi.fn()

function createContainer(childHtml: string) {
  const container = document.createElement('div')
  container.innerHTML = childHtml
  Object.defineProperty(container, 'clientHeight', { configurable: true, value: 500 })
  Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 500 })
  return container
}

function resizeContent(container: HTMLElement, scrollHeight: number) {
  Object.defineProperty(container, 'scrollHeight', { configurable: true, value: scrollHeight })
  act(() => notifyResize())
}

describe('detectar se a cifra passa da tela', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notifyResize = callback
        }
        observe() {}
        disconnect = disconnect
      }
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    disconnect.mockClear()
  })

  it('avisa quando a cifra cresce além da tela e quando volta a caber', () => {
    const container = createContainer('<div>cifra</div>')
    const containerRef = { current: container }
    const { result, unmount } = renderHook(() => useVerticalOverflow(containerRef, 'musica'))
    expect(result.current).toBe(false)
    resizeContent(container, 900)
    expect(result.current).toBe(true)
    resizeContent(container, 501)
    expect(result.current).toBe(false)
    unmount()
    expect(disconnect).toHaveBeenCalled()
  })

  it('sem conteúdo ou sem área de rolagem não mede nada', () => {
    const emptyRef = { current: createContainer('') }
    const missingRef = { current: null }
    expect(renderHook(() => useVerticalOverflow(emptyRef, 'vazio')).result.current).toBe(false)
    expect(renderHook(() => useVerticalOverflow(missingRef, 'nada')).result.current).toBe(false)
  })
})
