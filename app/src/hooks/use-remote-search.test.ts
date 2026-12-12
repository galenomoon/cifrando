import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OfflineError } from '../services/offline-error'
import { SEARCH_DEBOUNCE_MS, useRemoteSearch } from './use-remote-search'

type Search = (query: string, signal: AbortSignal) => Promise<string[]>

function renderSearch(search: Search, query = 'aqua') {
  return renderHook(({ trimmedQuery }) => useRemoteSearch(trimmedQuery, search), { initialProps: { trimmedQuery: query } })
}

async function waitDebounce() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS)
  })
}

describe('useRemoteSearch', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('fica parado sem texto e não busca', () => {
    const search = vi.fn<Search>()
    const { result } = renderSearch(search, '')
    expect(result.current).toEqual({ status: 'idle' })
    expect(search).not.toHaveBeenCalled()
  })

  it('espera a pessoa parar de digitar antes de buscar e entrega os resultados', async () => {
    const search = vi.fn<Search>(async query => [`${query}rela`])
    const { result } = renderSearch(search)
    expect(result.current).toEqual({ status: 'loading' })
    await waitDebounce()
    expect(search).toHaveBeenCalledTimes(1)
    expect(result.current).toEqual({ status: 'results', results: ['aquarela'] })
  })

  it('cancela a busca anterior quando o texto muda', async () => {
    const search = vi.fn<Search>((_query, signal) => new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(new DOMException('cancelada', 'AbortError')))))
    const { result, rerender } = renderSearch(search)
    await waitDebounce()
    rerender({ trimmedQuery: 'aquarel' })
    await act(async () => {
      await Promise.resolve()
    })
    expect(search.mock.calls[0][1].aborted).toBe(true)
    expect(result.current).toEqual({ status: 'loading' })
  })

  it('separa falta de conexão de erro do servidor', async () => {
    const offline = renderSearch(() => Promise.reject(new OfflineError()))
    await waitDebounce()
    expect(offline.result.current).toEqual({ status: 'offline' })
    const failed = renderSearch(() => Promise.reject(new Error('500')))
    await waitDebounce()
    expect(failed.result.current).toEqual({ status: 'error' })
  })
})
