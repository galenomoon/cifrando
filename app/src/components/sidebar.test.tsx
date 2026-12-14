import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { findSetlistById, listSetlists } from '../database/setlists-repository'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'
import { createSetlist } from '../database/setlists-repository'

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

  it('recolhe a barra lateral pelo botão, pelo Ctrl+\\ e pelo Cmd+Shift+B, lembrando a escolha', async () => {
    renderAppAt('/repertorios')
    await screen.findByRole('complementary', { name: 'Barra lateral' })
    await userEvent.click(screen.getByRole('button', { name: 'Recolher barra lateral' }))
    expect(screen.queryByRole('complementary', { name: 'Barra lateral' })).not.toBeInTheDocument()
    expect(localStorage.getItem('cifrando:sidebar-visible')).toBe('false')
    fireEvent.keyDown(window, { key: '\\', ctrlKey: true })
    expect(await screen.findByRole('complementary', { name: 'Barra lateral' })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'b', metaKey: true })
    expect(screen.getByRole('complementary', { name: 'Barra lateral' })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'B', metaKey: true, shiftKey: true })
    expect(screen.queryByRole('complementary', { name: 'Barra lateral' })).not.toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'b', ctrlKey: true, shiftKey: true })
    expect(await screen.findByRole('complementary', { name: 'Barra lateral' })).toBeInTheDocument()
  })

  it('cria um repertório pelo + da barra lateral', async () => {
    const router = renderAppAt('/')
    const sidebar = await screen.findByRole('complementary', { name: 'Barra lateral' })
    await userEvent.click(within(sidebar).getByRole('button', { name: 'Criar repertório' }))
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/repertorios\/.+/))
    expect(await listSetlists()).toHaveLength(1)
  })

  it('abre um repertório pelo menu do botão direito', async () => {
    const setlist = await createSetlist('Bar do Zé')
    const router = renderAppAt('/repertorios')
    const sidebar = await screen.findByRole('complementary', { name: 'Barra lateral' })
    fireEvent.contextMenu(await within(sidebar).findByRole('link', { name: /Bar do Zé/ }), { clientX: 40, clientY: 60 })
    await userEvent.click(within(await screen.findByRole('menu', { name: 'Bar do Zé' })).getByRole('menuitem', { name: 'Abrir' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(`/repertorios/${setlist.id}`))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('renomeia no próprio nome e apaga um repertório pelo botão direito', async () => {
    const setlist = await createSetlist('Bar do Zé')
    const router = renderAppAt(`/repertorios/${setlist.id}`)
    const sidebar = await screen.findByRole('complementary', { name: 'Barra lateral' })
    fireEvent.contextMenu(await within(sidebar).findByRole('link', { name: /Bar do Zé/ }), { clientX: 40, clientY: 60 })
    await userEvent.click(within(await screen.findByRole('menu', { name: 'Bar do Zé' })).getByRole('menuitem', { name: 'Renomear' }))
    const nameField = within(sidebar).getByRole('textbox', { name: 'Renomear Bar do Zé' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await userEvent.clear(nameField)
    await userEvent.type(nameField, 'Casamento{Enter}')
    await waitFor(async () => expect((await findSetlistById(setlist.id))?.name).toBe('Casamento'))

    fireEvent.contextMenu(await within(sidebar).findByRole('link', { name: /Casamento/ }), { clientX: 40, clientY: 60 })
    await userEvent.click(within(await screen.findByRole('menu', { name: 'Casamento' })).getByRole('menuitem', { name: 'Apagar repertório' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Apagar' }))
    await waitFor(async () => expect(await findSetlistById(setlist.id)).toBeUndefined())
    expect(router.state.location.pathname).toBe('/repertorios')
  })
})
