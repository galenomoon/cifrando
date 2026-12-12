import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { useVisibilityFilter } from './use-visibility-filter'

function renderFilter(initialEntry: string) {
  return renderHook(() => ({ ...useVisibilityFilter(), location: useLocation() }), {
    wrapper: ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>,
  })
}

describe('useVisibilityFilter', () => {
  it('mostra todas quando o endereço não pede filtro ou pede um que não existe', () => {
    expect(renderFilter('/biblioteca').result.current.filter).toBe('all')
    expect(renderFilter('/biblioteca?visibilidade=secretas').result.current.filter).toBe('all')
  })

  it('guarda o filtro no endereço sem perder os outros parâmetros e limpa ao voltar para todas', () => {
    const { result } = renderFilter('/biblioteca?ordem=titulo')
    act(() => result.current.changeFilter('public'))
    expect(result.current.filter).toBe('public')
    expect(result.current.location.search).toBe('?ordem=titulo&visibilidade=public')
    act(() => result.current.changeFilter('all'))
    expect(result.current.filter).toBe('all')
    expect(result.current.location.search).toBe('?ordem=titulo')
  })
})
