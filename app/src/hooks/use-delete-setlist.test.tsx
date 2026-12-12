import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { findSetlistById } from '../database/setlists-repository'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'
import { useDeleteSetlist } from './use-delete-setlist'

function renderDeleteSetlistAt(path: string) {
  const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
  return renderHook(() => ({ deleteSetlistAndLeave: useDeleteSetlist(), location: useLocation() }), { wrapper })
}

describe('Apagar repertório', () => {
  beforeEach(resetDatabase)

  it('sai da tela do repertório apagado', async () => {
    const { setlist } = await seedShow()
    const { result } = renderDeleteSetlistAt(`/repertorios/${setlist.id}`)
    await act(() => result.current.deleteSetlistAndLeave(setlist.id))
    expect(result.current.location.pathname).toBe('/repertorios')
    expect(await findSetlistById(setlist.id)).toBeUndefined()
  })

  it('fica onde está quando apaga de outra tela', async () => {
    const { setlist } = await seedShow()
    const { result } = renderDeleteSetlistAt('/biblioteca')
    await act(() => result.current.deleteSetlistAndLeave(setlist.id))
    expect(result.current.location.pathname).toBe('/biblioteca')
    expect(await findSetlistById(setlist.id)).toBeUndefined()
  })
})
