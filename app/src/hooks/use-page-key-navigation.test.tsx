import { fireEvent, render } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it } from 'vitest'
import { usePageKeyNavigation } from './use-page-key-navigation'

function renderPageKeyNavigation(previousPath: string | null, nextPath: string | null) {
  const router = createMemoryRouter(
    [
      {
        path: '*',
        Component: () => {
          usePageKeyNavigation(previousPath, nextPath)
          return <input aria-label="Busca" />
        },
      },
    ],
    { initialEntries: ['/atual'] }
  )
  render(<RouterProvider router={router} />)
  return () => router.state.location.pathname
}

describe('pedal de página (PageUp/PageDown)', () => {
  it('PageDown vai para a próxima e PageUp para a anterior', () => {
    const readPathname = renderPageKeyNavigation('/anterior', '/proxima')
    fireEvent.keyDown(window, { key: 'PageDown' })
    expect(readPathname()).toBe('/proxima')
    fireEvent.keyDown(window, { key: 'PageUp' })
    expect(readPathname()).toBe('/anterior')
  })

  it('outras teclas e pontas do repertório não navegam', () => {
    const readPathname = renderPageKeyNavigation(null, null)
    fireEvent.keyDown(window, { key: 'PageDown' })
    fireEvent.keyDown(window, { key: 'Enter' })
    expect(readPathname()).toBe('/atual')
  })

  it('não navega enquanto a pessoa digita', () => {
    const readPathname = renderPageKeyNavigation('/anterior', '/proxima')
    fireEvent.keyDown(document.querySelector('input')!, { key: 'PageDown' })
    expect(readPathname()).toBe('/atual')
  })
})
