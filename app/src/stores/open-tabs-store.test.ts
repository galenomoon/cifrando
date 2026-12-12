import { afterEach, describe, expect, it, vi } from 'vitest'

const STORAGE_KEY = 'cifrando:open-tabs'

async function importFreshStore() {
  vi.resetModules()
  return import('./open-tabs-store')
}

describe('abas abertas', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('recupera as abas guardadas e ignora as que vieram corrompidas', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ key: 'a', path: '/a', title: 'A' }, null, { path: '/sem-chave' }]))
    const { readOpenTabs } = await importFreshStore()
    expect(readOpenTabs()).toEqual([{ key: 'a', path: '/a', title: 'A' }])
  })

  it('valor guardado que não é lista ou não é JSON vira nenhuma aba', async () => {
    localStorage.setItem(STORAGE_KEY, '{"key":"a"}')
    expect((await importFreshStore()).readOpenTabs()).toEqual([])
    localStorage.setItem(STORAGE_KEY, 'não é json')
    expect((await importFreshStore()).readOpenTabs()).toEqual([])
  })

  it('abre, atualiza, fecha e limita a quantidade de abas', async () => {
    const { closeTab, closeTabsMatching, openTab, readOpenTabs, subscribeToOpenTabs } = await importFreshStore()
    const listener = vi.fn()
    const unsubscribe = subscribeToOpenTabs(listener)
    openTab({ key: 'a', path: '/a', title: 'A' })
    openTab({ key: 'a', path: '/a', title: 'A' })
    expect(listener).toHaveBeenCalledTimes(1)
    openTab({ key: 'b', path: '/b', title: 'B' })
    openTab({ key: 'a', path: '/a-renomeada', title: 'A' })
    expect(readOpenTabs()).toEqual([{ key: 'a', path: '/a-renomeada', title: 'A' }, { key: 'b', path: '/b', title: 'B' }])
    expect(closeTab('a')).toBe('/b')
    expect(closeTab('b')).toBeNull()
    Array.from({ length: 13 }, (_, index) => openTab({ key: `aba-${index}`, path: `/${index}`, title: `${index}` }))
    expect(readOpenTabs()).toHaveLength(12)
    expect(readOpenTabs()[0].key).toBe('aba-1')
    closeTabsMatching(tab => tab.key !== 'aba-5')
    expect(readOpenTabs().map(tab => tab.key)).toEqual(['aba-5'])
    unsubscribe()
  })

  it('sem acesso ao armazenamento as abas ficam só na memória', async () => {
    const { openTab, readOpenTabs } = await importFreshStore()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio')
    })
    openTab({ key: 'a', path: '/a', title: 'A' })
    expect(readOpenTabs()).toEqual([{ key: 'a', path: '/a', title: 'A' }])
  })
})
