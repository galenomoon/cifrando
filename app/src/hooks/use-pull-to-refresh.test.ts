import { act, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readPageRefreshCount } from '../stores/page-refresh-store'
import { usePullToRefresh } from './use-pull-to-refresh'

vi.mock('../sync/sync-scheduler', () => ({ requestSync: vi.fn() }))

function createContainer() {
  const container = document.createElement('div')
  container.innerHTML = '<p>texto da página</p><div role="dialog"><button>dentro do painel</button></div>'
  document.body.append(container)
  return container
}

function renderPullToRefresh(container: HTMLElement | null) {
  const containerRef = { current: container }
  return renderHook(() => usePullToRefresh(containerRef))
}

function touchAt(clientX: number, clientY: number) {
  return { touches: [{ clientX, clientY }] }
}

function pullDown(target: Node, distance: number, horizontalDrift = 0) {
  fireEvent.touchStart(target, touchAt(100, 100))
  fireEvent.touchMove(target, touchAt(100 + horizontalDrift / 2, 100 + distance / 2))
  fireEvent.touchMove(target, touchAt(100 + horizontalDrift, 100 + distance))
}

describe('puxar para atualizar', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: vi.fn() })
  })

  afterEach(() => {
    document.body.innerHTML = ''
    Reflect.deleteProperty(navigator, 'vibrate')
    vi.useRealTimers()
  })

  it('acompanha o dedo, vibra ao passar do ponto e atualiza ao soltar', () => {
    vi.useFakeTimers()
    const container = createContainer()
    const { result } = renderPullToRefresh(container)
    const refreshCountBefore = readPageRefreshCount()
    pullDown(container, 100)
    expect(result.current.pullDistance).toBe(50)
    fireEvent.touchMove(container, touchAt(100, 260))
    fireEvent.touchMove(container, touchAt(100, 280))
    expect(result.current.pullDistance).toBe(90)
    expect(navigator.vibrate).toHaveBeenCalledTimes(1)
    fireEvent.touchEnd(container)
    expect(result.current).toEqual({ pullDistance: 64, isRefreshing: true })
    expect(readPageRefreshCount()).toBe(refreshCountBefore + 1)
    pullDown(container, 300)
    expect(result.current.pullDistance).toBe(64)
    act(() => vi.advanceTimersByTime(700))
    expect(result.current).toEqual({ pullDistance: 0, isRefreshing: false })
  })

  it('puxão curto volta ao lugar sem atualizar', () => {
    const container = createContainer()
    const { result } = renderPullToRefresh(container)
    const refreshCountBefore = readPageRefreshCount()
    fireEvent.touchStart(container, touchAt(100, 100))
    fireEvent.touchMove(container, touchAt(100, 104))
    expect(result.current.pullDistance).toBe(0)
    pullDown(container.querySelector('p')!.firstChild!, 60)
    expect(result.current.pullDistance).toBe(30)
    fireEvent.touchCancel(container)
    expect(result.current.pullDistance).toBe(0)
    expect(readPageRefreshCount()).toBe(refreshCountBefore)
  })

  it('não puxa de lado, com dois dedos, no meio da página nem dentro de painéis', () => {
    const container = createContainer()
    const { result } = renderPullToRefresh(container)
    pullDown(container, 10, 300)
    fireEvent.touchMove(container, touchAt(100, 400))
    fireEvent.touchStart(container, { touches: [touchAt(0, 0).touches[0], touchAt(10, 10).touches[0]] })
    fireEvent.touchMove(container, touchAt(100, 400))
    pullDown(container.querySelector('button')!, 300)
    container.scrollTop = 50
    pullDown(container, 300)
    fireEvent.touchMove(container, touchAt(100, 103))
    expect(result.current.pullDistance).toBe(0)
    fireEvent.touchEnd(container)
    expect(result.current.pullDistance).toBe(0)
  })

  it('sem área de rolagem não faz nada', () => {
    const { result } = renderPullToRefresh(null)
    expect(result.current).toEqual({ pullDistance: 0, isRefreshing: false })
  })
})
