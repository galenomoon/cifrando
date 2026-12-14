import type { SongVisibility } from '@cifrando/core'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../database/cifrando-database'
import { saveSession } from '../database/meta-repository'
import { createComposition, createFork } from '../database/studio-repository'
import { openSongMenu } from '../stores/song-menu-store'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'

async function openMenuOn(title: string) {
  const sidebar = await screen.findByRole('complementary', { name: 'Barra lateral' })
  fireEvent.contextMenu(await within(sidebar).findByRole('link', { name: new RegExp(`^${title}`) }), { clientX: 40, clientY: 60 })
  return screen.findByRole('menu', { name: title })
}

async function seedOwnComposition(title: string, visibility: SongVisibility) {
  await saveSession({ token: 't', user: { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' } })
  const composition = await createComposition('Ana Lima')
  await database.songs.update(composition.id, { title, visibility })
  return composition
}

describe('Ações do menu da música', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.restoreAllMocks())

  it('abre a música escolhida', async () => {
    const song = await seedSong('Aquarela')
    const router = renderAppAt('/repertorios')
    await userEvent.click(within(await openMenuOn('Aquarela')).getByRole('menuitem', { name: 'Abrir' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(`/musica/${song.id}`))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('leva da original para a minha versão e de volta', async () => {
    const original = await seedSong('Aquarela')
    const fork = await createFork(original.id)
    const router = renderAppAt('/repertorios')
    const sidebar = await screen.findByRole('complementary', { name: 'Barra lateral' })
    const [originalLink] = (await within(sidebar).findAllByRole('link', { name: /^Aquarela/ })).filter(link => !link.textContent?.includes('minha'))
    fireEvent.contextMenu(originalLink, { clientX: 40, clientY: 60 })
    const originalMenu = await screen.findByRole('menu', { name: 'Aquarela' })
    expect(await within(originalMenu).findByRole('menuitem', { name: 'Editar minha versão' })).toBeInTheDocument()
    await userEvent.click(within(originalMenu).getByRole('menuitem', { name: 'Abrir minha versão' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(`/musica/${fork.id}`))

    fireEvent.contextMenu(within(sidebar).getByRole('link', { name: /minha/ }), { clientX: 40, clientY: 60 })
    const forkMenu = await screen.findByRole('menu', { name: 'Aquarela' })
    expect(within(forkMenu).getByRole('menuitem', { name: 'Editar' })).toBeInTheDocument()
    await userEvent.click(within(forkMenu).getByRole('menuitem', { name: 'Ver original' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(`/musica/${original.id}`))
  })

  it('copia o link de uma composição não listada; privada não oferece o link', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const composition = await seedOwnComposition('Minha canção', 'unlisted')
    renderAppAt('/repertorios')
    await userEvent.click(within(await openMenuOn('Minha canção')).getByRole('menuitem', { name: 'Copiar link' }))
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/p/${composition.id}`)
    expect(await screen.findByText('Link copiado')).toBeInTheDocument()
    await database.songs.update(composition.id, { visibility: 'private' })
    expect(within(await openMenuOn('Minha canção')).queryByRole('menuitem', { name: 'Copiar link' })).not.toBeInTheDocument()
  })

  it('edita uma composição própria no estúdio', async () => {
    const composition = await seedOwnComposition('Minha canção', 'private')
    const router = renderAppAt('/repertorios')
    await userEvent.click(within(await openMenuOn('Minha canção')).getByRole('menuitem', { name: 'Editar' }))
    await waitFor(() => expect(router.state.location.pathname + router.state.location.search).toBe(`/musica/${composition.id}?editar`))
  })

  it('abre a página original no Cifra Club', async () => {
    const openWindow = vi.spyOn(window, 'open').mockReturnValue(null)
    const song = await seedSong('Aquarela')
    renderAppAt('/repertorios')
    await userEvent.click(within(await openMenuOn('Aquarela')).getByRole('menuitem', { name: 'Abrir no Cifra Club' }))
    expect(openWindow).toHaveBeenCalledWith(song.sourceUrl, '_blank', 'noopener')
  })

  it('fecha clicando fora ou com o botão direito fora, e ignora outras teclas', async () => {
    await seedSong('Aquarela')
    renderAppAt('/repertorios')
    const menu = await openMenuOn('Aquarela')
    await userEvent.keyboard('a')
    expect(menu).toBeInTheDocument()
    fireEvent.contextMenu(menu.parentElement as HTMLElement)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    const reopenedMenu = await openMenuOn('Aquarela')
    await userEvent.click(reopenedMenu.parentElement as HTMLElement)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('troca para o menu da outra música quando o pedido muda', async () => {
    await seedSong('Aquarela')
    const other = await seedSong('Wave')
    renderAppAt('/repertorios')
    await openMenuOn('Aquarela')
    act(() => openSongMenu({ songId: other.id, x: 10, y: 10 }))
    expect(await screen.findByRole('menu', { name: 'Wave' })).toBeInTheDocument()
    expect(screen.queryByRole('menu', { name: 'Aquarela' })).not.toBeInTheDocument()
  })
})
