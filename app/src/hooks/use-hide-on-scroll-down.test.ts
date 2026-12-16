import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useHideOnScrollDown } from './use-hide-on-scroll-down'

describe('useHideOnScrollDown', () => {
  it('fora de uma área rolável fica sempre visível', () => {
    const { result } = renderHook(() => useHideOnScrollDown({ current: document.createElement('div') }))
    expect(result.current).toBe(false)
  })
})
