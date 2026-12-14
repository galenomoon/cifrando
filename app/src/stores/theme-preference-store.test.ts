import { afterEach, describe, expect, it, vi } from 'vitest'

async function importFreshStore() {
  vi.resetModules()
  return import('./theme-preference-store')
}

describe('preferência de tema', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('segue o sistema por padrão e quando o valor guardado não é um tema', async () => {
    expect((await importFreshStore()).readThemePreference()).toBe('system')
    localStorage.setItem('cifrando:theme', 'roxo')
    expect((await importFreshStore()).readThemePreference()).toBe('system')
  })

  it('guarda a escolha e avisa quem está ouvindo', async () => {
    const { changeThemePreference, readThemePreference, subscribeToThemePreference } = await importFreshStore()
    const listener = vi.fn()
    const unsubscribe = subscribeToThemePreference(listener)
    changeThemePreference('light')
    expect(readThemePreference()).toBe('light')
    expect(localStorage.getItem('cifrando:theme')).toBe('light')
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
    expect((await importFreshStore()).readThemePreference()).toBe('light')
  })

  it('sem acesso ao armazenamento o tema fica só na memória', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    const { changeThemePreference, readThemePreference } = await importFreshStore()
    expect(readThemePreference()).toBe('system')
    changeThemePreference('dark')
    expect(readThemePreference()).toBe('dark')
  })
})
