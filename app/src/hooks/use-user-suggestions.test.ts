import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveSession } from '../database/meta-repository'
import { resetDatabase } from '../test/reset-database'
import { useUserSuggestions } from './use-user-suggestions'

const CAIO = { userId: 'caio', username: 'caio', artistName: 'Caio Prado', avatarUrl: null }
const CAMILA = { userId: 'camila', username: 'camila', artistName: 'Camila', avatarUrl: null }

function stubUserSearch() {
  const pendingResponses: Array<(users: unknown[]) => void> = []
  const fetchMock = vi.fn(
    () =>
      new Promise(resolve => {
        pendingResponses.push(users => resolve({ ok: true, status: 200, json: async () => ({ users }) }))
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return { fetchMock, pendingResponses }
}

describe('Sugestões de @usuário', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('só busca a partir de duas letras, sem contar o @', async () => {
    const { fetchMock } = stubUserSearch()
    renderHook(() => useUserSuggestions(' @c '))
    await new Promise(resolve => setTimeout(resolve, 300))
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('mostra só o resultado do termo atual', async () => {
    await saveSession({ token: 't', user: { id: 'ana', email: 'a@x.com', username: 'ana', artistName: 'Ana' } })
    const { fetchMock, pendingResponses } = stubUserSearch()
    const { result, rerender } = renderHook(({ query }) => useUserSuggestions(query), { initialProps: { query: 'cai' } })
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    rerender({ query: 'cam' })
    await act(async () => pendingResponses[0]([CAIO]))
    expect(result.current).toEqual([])
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    await act(async () => pendingResponses[1]([CAMILA]))
    expect(result.current).toEqual([CAMILA])
  })

  it('sem conta, fica sem sugestões', async () => {
    const { fetchMock } = stubUserSearch()
    const { result } = renderHook(() => useUserSuggestions('caio'))
    await new Promise(resolve => setTimeout(resolve, 300))
    expect(fetchMock).not.toHaveBeenCalled()
    expect(result.current).toEqual([])
  })
})
