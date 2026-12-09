import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'

describe('Sidebar', () => {
  beforeEach(() => {
    localStorage.clear()
    return resetDatabase()
  })

  it('recolhe e expande cada lista, lembrando a escolha', async () => {
    await seedSong('Aquarela')
    renderAppAt('/repertorios')
    const sidebar = await screen.findByRole('complementary', { name: 'Barra lateral' })
    const libraryToggle = within(sidebar).getByRole('button', { name: /Biblioteca/ })
    expect(await within(sidebar).findByRole('link', { name: /Aquarela/ })).toBeInTheDocument()
    await userEvent.click(libraryToggle)
    expect(libraryToggle).toHaveAttribute('aria-expanded', 'false')
    expect(within(sidebar).queryByRole('link', { name: /Aquarela/ })).not.toBeInTheDocument()
    expect(localStorage.getItem('cifrando:sidebar-collapsed:Biblioteca')).toBe('1')
    await userEvent.click(libraryToggle)
    expect(await within(sidebar).findByRole('link', { name: /Aquarela/ })).toBeInTheDocument()
  })
})
