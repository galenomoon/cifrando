import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readCurrentToast, showToast, subscribeToToasts } from './toast-store'

describe('avisos rápidos', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('o aviso some sozinho, mas um aviso novo não é apagado pelo tempo do anterior', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeToToasts(listener)
    showToast('Salvo')
    vi.advanceTimersByTime(1000)
    showToast('Adicionado ao repertório')
    vi.advanceTimersByTime(1200)
    expect(readCurrentToast()?.message).toBe('Adicionado ao repertório')
    vi.advanceTimersByTime(1000)
    expect(readCurrentToast()).toBeNull()
    expect(listener).toHaveBeenCalledTimes(3)
    unsubscribe()
    showToast('Ninguém ouvindo')
    expect(listener).toHaveBeenCalledTimes(3)
  })
})
