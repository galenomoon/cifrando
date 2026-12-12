import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCollapsedGroup } from './use-collapsed-group'

const STORAGE_KEY = 'cifrando:sidebar-collapsed:shows'

describe('useCollapsedGroup', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('começa aberto e lembra no aparelho quando o grupo é recolhido e reaberto', () => {
    const { result } = renderHook(() => useCollapsedGroup('shows'))
    expect(result.current.isCollapsed).toBe(false)
    act(() => result.current.toggleCollapsed())
    expect(result.current.isCollapsed).toBe(true)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('1')
    act(() => result.current.toggleCollapsed())
    expect(localStorage.getItem(STORAGE_KEY)).toBe('0')
  })

  it('abre recolhido quando o aparelho lembra assim', () => {
    localStorage.setItem(STORAGE_KEY, '1')
    const { result } = renderHook(() => useCollapsedGroup('shows'))
    expect(result.current.isCollapsed).toBe(true)
  })

  it('continua funcionando quando o armazenamento do aparelho está bloqueado', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    const { result } = renderHook(() => useCollapsedGroup('shows'))
    expect(result.current.isCollapsed).toBe(false)
    act(() => result.current.toggleCollapsed())
    expect(result.current.isCollapsed).toBe(true)
  })
})
