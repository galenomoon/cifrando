import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { database } from '../database/cifrando-database'
import { saveSession } from '../database/meta-repository'
import { createSetlist, listSetlistItems } from '../database/setlists-repository'
import { findSongById } from '../database/songs-repository'
import { createComposition } from '../database/studio-repository'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'
import { openSongMoreMenu } from '../test/song-viewer-actions'

async function openMenuOn(title: string) {
  const [row] = await screen.findAllByRole('link', { name: new RegExp(title) })
  fireEvent.contextMenu(row, { clientX: 40, clientY: 60 })
  return screen.findByRole('menu', { name: title })
}

describe('Menu da música (botão direito / toque longo)', () => {
  beforeEach(resetDatabase)

  it('adiciona a um repertório sem abrir a música', async () => {
    await seedSong('Aquarela')
    const setlist = await createSetlist('Bar do Zé')
    renderAppAt('/')
    const menu = await openMenuOn('Aquarela')
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Adicionar a um repertório' }))
    await userEvent.click(await screen.findByRole('button', { name: /Bar do Zé/ }))
    await waitFor(async () => expect(await listSetlistItems(setlist.id)).toHaveLength(1))
  })

  it('remove da biblioteca depois de confirmar', async () => {
    const song = await seedSong('Aquarela')
    renderAppAt('/')
    const menu = await openMenuOn('Aquarela')
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Remover da biblioteca' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Remover' }))
    await waitFor(async () => expect(await findSongById(song.id)).toBeUndefined())
  })

  it('só composição própria oferece compartilhar, e lá escolhe quem pode ver', async () => {
    await saveSession({ token: 't', user: { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' } })
    const composition = await createComposition('Ana Lima')
    await database.songs.update(composition.id, { title: 'Minha canção' })
    await seedSong('Aquarela')
    renderAppAt('/')

    const importedMenu = await openMenuOn('Aquarela')
    expect(within(importedMenu).queryByRole('menuitem', { name: 'Compartilhar' })).not.toBeInTheDocument()
    expect(within(importedMenu).getByRole('menuitem', { name: 'Criar minha versão' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')

    const ownMenu = await openMenuOn('Minha canção')
    await userEvent.click(within(ownMenu).getByRole('menuitem', { name: 'Compartilhar' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Compartilhar' }))
    expect(dialog.getByRole('radio', { name: /^Privada/ })).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(dialog.getByRole('radio', { name: /^Pública/ }))
    await waitFor(async () => expect((await findSongById(composition.id))?.visibility).toBe('public'))
    await waitFor(() => expect(within(screen.getByRole('dialog', { name: 'Compartilhar' })).getByRole('radio', { name: /^Pública/ })).toHaveAttribute('aria-checked', 'true'))
  })

  it('não oferece Abrir quando a música já está aberta', async () => {
    const song = await seedSong('Aquarela')
    renderAppAt(`/musica/${song.id}`)
    const menu = await openSongMoreMenu()
    expect(menu.queryByRole('menuitem', { name: 'Abrir' })).not.toBeInTheDocument()
    expect(menu.getByRole('menuitem', { name: 'Adicionar a um repertório' })).toBeInTheDocument()
  })
})
