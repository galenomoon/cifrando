import { act, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAutoScroll } from './use-auto-scroll'

let pendingFrame: FrameRequestCallback | null = null

function runNextFrame(currentTime: number) {
  const frame = pendingFrame
  pendingFrame = null
  act(() => frame?.(currentTime))
}

function createScrollContainer() {
  const container = document.createElement('div')
  container.setAttribute('data-scroll-container', '')
  const anchor = document.createElement('div')
  container.append(anchor)
  document.body.append(container)
  let scrollTop = 0
  Object.defineProperty(container, 'scrollTop', {
    configurable: true,
    get: () => scrollTop,
    set: (value: number) => {
      scrollTop = value
    },
  })
  Object.defineProperty(container, 'clientHeight', { configurable: true, value: 500 })
  Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 1000 })
  return { container, anchorRef: { current: anchor } }
}

describe('rolagem automática', () => {
  beforeEach(() => {
    vi.spyOn(performance, 'now').mockReturnValue(0)
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      pendingFrame = callback
      return 1
    })
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
  })

  afterEach(() => {
    pendingFrame = null
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('desce a página no ritmo escolhido e para sozinha no fim', () => {
    const { container, anchorRef } = createScrollContainer()
    const { result } = renderHook(() => useAutoScroll(anchorRef, 2))
    act(() => result.current.toggleAutoScroll())
    expect(result.current.isScrolling).toBe(true)
    runNextFrame(1000)
    expect(container.scrollTop).toBe(50)
    container.scrollTop = 498
    runNextFrame(1010)
    expect(result.current.isScrolling).toBe(false)
    expect(pendingFrame).toBeNull()
  })

  it('para quando a pessoa rola com a mão ou toca na tela', () => {
    const { container, anchorRef } = createScrollContainer()
    const { result } = renderHook(() => useAutoScroll(anchorRef, 1))
    act(() => result.current.toggleAutoScroll())
    fireEvent.wheel(container)
    expect(result.current.isScrolling).toBe(false)
    act(() => result.current.setAutoScroll(true))
    fireEvent.touchStart(container)
    expect(result.current.isScrolling).toBe(false)
    expect(cancelAnimationFrame).toHaveBeenCalled()
  })

  it('sem área de rolagem não anima nada', () => {
    const anchorRef = { current: null }
    const { result } = renderHook(() => useAutoScroll(anchorRef, 1))
    act(() => result.current.toggleAutoScroll())
    expect(result.current.isScrolling).toBe(true)
    expect(pendingFrame).toBeNull()
  })
})
