import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveSession } from '../database/meta-repository'
import { createComposition, createFork, findForkOf } from '../database/studio-repository'
import { readCurrentToast } from '../stores/toast-store'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'
import { openSongMoreMenu } from '../test/song-viewer-actions'

const ANA = { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' }

describe('Editar música', () => {
  beforeEach(async () => {
    await resetDatabase()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await saveSession({ token: 't', user: ANA })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('composição própria abre direto no estúdio', async () => {
    const composition = await createComposition('Ana Lima')
    const router = renderAppAt(`/musica/${composition.id}`)
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: 'Editar' }))
    await waitFor(() => expect(router.state.location.pathname + router.state.location.search).toBe(`/musica/${composition.id}?editar`))
  })

  it('com versão já criada, abre a mesma versão sem avisar de novo', async () => {
    const original = await seedSong('Aquarela')
    const fork = await createFork(original.id)
    const toastBefore = readCurrentToast()
    const router = renderAppAt(`/musica/${original.id}`)
    const menu = await openSongMoreMenu()
    await userEvent.click(await menu.findByRole('menuitem', { name: 'Editar minha versão' }))
    await waitFor(() => expect(router.state.location.pathname + router.state.location.search).toBe(`/musica/${fork.id}?editar`))
    expect(readCurrentToast()).toBe(toastBefore)
    expect(screen.queryByText('Sua versão foi criada · a original continua igual')).not.toBeInTheDocument()
  })

  it('editar a cifra do Cifra Club pela página dela troca a aba pela sua versão, no mesmo lugar', async () => {
    const original = await seedSong('Aquarela')
    const router = renderAppAt(`/musica/${original.id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' })
    await within(tabs).findByRole('link', { name: 'Aquarela' })
    await userEvent.click(await screen.findByRole('button', { name: 'Editar' }))
    await waitFor(() => expect(router.state.location.search).toBe('?editar'))
    const fork = await findForkOf(original.id)
    expect(router.state.location.pathname).toBe(`/musica/${fork!.id}`)
    await waitFor(() => expect(within(tabs).getAllByRole('link').map(link => link.getAttribute('href'))).toEqual([`/musica/${fork!.id}`]))
  })

  it('editar pelo menu estando em outra página abre a versão numa aba nova', async () => {
    const original = await seedSong('Aquarela')
    const router = renderAppAt('/repertorios')
    const sidebar = await screen.findByRole('complementary', { name: 'Barra lateral' })
    fireEvent.contextMenu(await within(sidebar).findByRole('link', { name: /^Aquarela/ }), { clientX: 40, clientY: 60 })
    await userEvent.click(within(await screen.findByRole('menu', { name: 'Aquarela' })).getByRole('menuitem', { name: 'Criar minha versão' }))
    await waitFor(() => expect(router.state.location.search).toBe('?editar'))
    expect(router.state.location.pathname).not.toBe(`/musica/${original.id}`)
  })
})
