import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'
import { useSearchSetlistContext } from './use-search-setlist-context'

function waitForLiveQueries() {
  return act(() => new Promise(resolve => setTimeout(resolve, 50)))
}

function renderSearchContextAt(path: string) {
  const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
  return renderHook(() => useSearchSetlistContext(), { wrapper })
}

describe('Busca no contexto de um repertório', () => {
  beforeEach(resetDatabase)

  it('acha o repertório pelo parâmetro da busca', async () => {
    const { setlist } = await seedShow()
    const { result } = renderSearchContextAt(`/buscar?repertorio=${setlist.id}`)
    await waitFor(() => expect(result.current?.name).toBe('Bar do Zé'))
  })

  it('ignora um repertório que não existe mais', async () => {
    await seedShow()
    const { result } = renderSearchContextAt('/buscar?repertorio=apagado')
    await waitForLiveQueries()
    expect(result.current).toBeNull()
  })

  it('sem parâmetro, a busca é a normal', async () => {
    const { result } = renderSearchContextAt('/buscar')
    await waitForLiveQueries()
    expect(result.current).toBeNull()
  })
})
