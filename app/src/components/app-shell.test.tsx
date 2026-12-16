import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it } from 'vitest'
import { routes } from '../router'

function renderAppAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('AppShell', () => {
  it('abre na Biblioteca', () => {
    renderAppAt('/')
    expect(screen.getByRole('heading', { name: 'Biblioteca' })).toBeInTheDocument()
  })

  it('navega para Repertórios pelas abas', async () => {
    renderAppAt('/')
    await userEvent.click(screen.getAllByRole('link', { name: 'Repertórios' })[0])
    expect(screen.getByRole('heading', { name: 'Repertórios' })).toBeInTheDocument()
  })

  it('marca como ativa só a aba da rota atual', () => {
    renderAppAt('/repertorios')
    const activeLinks = screen.getAllByRole('link', { current: 'page' })
    expect(activeLinks.every(link => link.getAttribute('aria-label') === 'Repertórios' || link.textContent === 'Repertórios')).toBe(true)
  })

  it('abre a busca com Ctrl+K', async () => {
    const router = renderAppAt('/repertorios')
    await userEvent.keyboard('{Control>}k{/Control}')
    expect(router.state.location.pathname).toBe('/buscar')
  })

  it('abre a busca com Cmd+K', async () => {
    const router = renderAppAt('/')
    await userEvent.keyboard('{Meta>}k{/Meta}')
    expect(router.state.location.pathname).toBe('/buscar')
  })

  it('ignora K sem modificador', async () => {
    const router = renderAppAt('/')
    await userEvent.keyboard('k')
    expect(router.state.location.pathname).toBe('/')
  })

  it('foca o campo de busca ao abrir Buscar', () => {
    renderAppAt('/buscar')
    expect(screen.getByRole('searchbox')).toHaveFocus()
  })

  it('leva da busca falsa da Biblioteca para Buscar', async () => {
    const router = renderAppAt('/')
    await userEvent.click(screen.getByRole('link', { name: 'Buscar na biblioteca e no Cifra Club' }))
    expect(router.state.location.pathname).toBe('/buscar')
  })
})
