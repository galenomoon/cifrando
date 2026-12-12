import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPersistedToggle } from './create-persisted-toggle'

describe('createPersistedToggle', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('começa no padrão e guarda cada troca', () => {
    const toggle = createPersistedToggle('teste:painel', true)
    const listener = vi.fn()
    const unsubscribe = toggle.subscribe(listener)
    expect(toggle.read()).toBe(true)
    toggle.toggle()
    expect(toggle.read()).toBe(false)
    expect(localStorage.getItem('teste:painel')).toBe('false')
    expect(createPersistedToggle('teste:painel', true).read()).toBe(false)
    unsubscribe()
    toggle.toggle()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('lê o valor "true" guardado', () => {
    localStorage.setItem('teste:painel', 'true')
    expect(createPersistedToggle('teste:painel', false).read()).toBe(true)
  })

  it('sem acesso ao armazenamento continua funcionando só na memória', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    const toggle = createPersistedToggle('teste:painel', true)
    expect(toggle.read()).toBe(true)
    toggle.toggle()
    expect(toggle.read()).toBe(false)
  })
})
