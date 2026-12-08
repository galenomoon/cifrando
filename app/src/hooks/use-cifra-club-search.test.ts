import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCifraClubSearch } from './use-cifra-club-search'

const AQUARELA_DOC = { txt: 'Aquarela', art: 'Toquinho', dns: 'toquinho', url: 'aquarela', imgm: '' }

describe('useCifraClubSearch', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('fica parado sem texto', () => {
    const { result } = renderHook(() => useCifraClubSearch('   '))
    expect(result.current).toEqual({ status: 'idle' })
  })

  it('busca depois do debounce e mostra os resultados', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ docs: [AQUARELA_DOC] }) }))
    const { result } = renderHook(() => useCifraClubSearch('aquarela'))
    expect(result.current).toEqual({ status: 'loading' })
    await waitFor(() => expect(result.current.status).toBe('results'))
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('faz uma requisição só enquanto a pessoa digita', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ docs: [] }) }))
    const { result, rerender } = renderHook(({ query }) => useCifraClubSearch(query), { initialProps: { query: 'a' } })
    rerender({ query: 'aq' })
    rerender({ query: 'aqua' })
    await waitFor(() => expect(result.current.status).toBe('results'))
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledWith('/api/search/cifra-club?q=aqua', expect.anything())
  })

  it('mostra offline quando a rede falha', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    const { result } = renderHook(() => useCifraClubSearch('aquarela'))
    await waitFor(() => expect(result.current).toEqual({ status: 'offline' }))
  })

  it('mostra erro quando o Cifra Club falha', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }))
    const { result } = renderHook(() => useCifraClubSearch('aquarela'))
    await waitFor(() => expect(result.current).toEqual({ status: 'error' }))
  })
})
