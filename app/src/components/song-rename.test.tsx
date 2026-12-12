import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { findSongById } from '../database/songs-repository'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'
import { openSongMoreMenu } from '../test/song-viewer-actions'

async function chooseRenameOn(row: HTMLElement, title: string) {
  fireEvent.contextMenu(row, { clientX: 40, clientY: 60 })
  await userEvent.click(within(await screen.findByRole('menu', { name: title })).getByRole('menuitem', { name: 'Renomear' }))
}

async function findSidebar() {
  return screen.findByRole('complementary', { name: 'Barra lateral' })
}

describe('Renomear música', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.restoreAllMocks())

  it('na barra lateral, edita o nome no próprio item, como um arquivo', async () => {
    vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([new DOMRect()] as unknown as DOMRectList)
    const song = await seedSong('Aquarela')
    renderAppAt('/repertorios')
    const sidebar = await findSidebar()
    await chooseRenameOn(await within(sidebar).findByRole('link', { name: /Aquarela/ }), 'Aquarela')
    const field = within(sidebar).getByRole('textbox', { name: 'Renomear Aquarela' })
    expect(field).toHaveFocus()
    expect(field).toHaveValue('Aquarela')
    await userEvent.clear(field)
    await userEvent.type(field, '  Aquarela ao vivo  {Enter}')
    await waitFor(async () => expect((await findSongById(song.id))?.title).toBe('Aquarela ao vivo'))
    expect(await within(sidebar).findByRole('link', { name: /Aquarela ao vivo/ })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('salva ao sair do campo e desiste com Esc', async () => {
    const song = await seedSong('Aquarela')
    renderAppAt('/repertorios')
    const sidebar = await findSidebar()
    await chooseRenameOn(await within(sidebar).findByRole('link', { name: /Aquarela/ }), 'Aquarela')
    const field = within(sidebar).getByRole('textbox', { name: 'Renomear Aquarela' })
    await userEvent.clear(field)
    await userEvent.type(field, 'Rascunho{Escape}')
    expect(await within(sidebar).findByRole('link', { name: /Aquarela/ })).toBeInTheDocument()
    expect((await findSongById(song.id))?.title).toBe('Aquarela')

    await chooseRenameOn(within(sidebar).getByRole('link', { name: /Aquarela/ }), 'Aquarela')
    const secondField = within(sidebar).getByRole('textbox', { name: 'Renomear Aquarela' })
    await userEvent.clear(secondField)
    await userEvent.type(secondField, 'Toquinho')
    fireEvent.blur(secondField)
    await waitFor(async () => expect((await findSongById(song.id))?.title).toBe('Toquinho'))
  })

  it('salva uma vez só quando Enter e a saída do campo acontecem juntos', async () => {
    const song = await seedSong('Aquarela')
    renderAppAt('/repertorios')
    const sidebar = await findSidebar()
    await chooseRenameOn(await within(sidebar).findByRole('link', { name: /Aquarela/ }), 'Aquarela')
    const field = within(sidebar).getByRole('textbox', { name: 'Renomear Aquarela' })
    fireEvent.change(field, { target: { value: 'Wave' } })
    fireEvent.keyDown(field, { key: 'Enter' })
    fireEvent.change(field, { target: { value: 'Outra' } })
    fireEvent.blur(field)
    await waitFor(async () => expect((await findSongById(song.id))?.title).toBe('Wave'))
    expect(await within(sidebar).findByRole('link', { name: /Wave/ })).toBeInTheDocument()
  })

  it('mantém o nome quando o campo fica vazio', async () => {
    const song = await seedSong('Aquarela')
    renderAppAt('/repertorios')
    const sidebar = await findSidebar()
    await chooseRenameOn(await within(sidebar).findByRole('link', { name: /Aquarela/ }), 'Aquarela')
    await userEvent.clear(within(sidebar).getByRole('textbox', { name: 'Renomear Aquarela' }))
    await userEvent.keyboard('{Enter}')
    expect(await within(sidebar).findByRole('link', { name: /Aquarela/ })).toBeInTheDocument()
    expect((await findSongById(song.id))?.title).toBe('Aquarela')
  })

  it('na lista da biblioteca, abre o modal no celular e o campo no nome no computador', async () => {
    const song = await seedSong('Aquarela')
    renderAppAt('/')
    const main = await screen.findByRole('main')
    await chooseRenameOn(await within(main).findByRole('link', { name: /Aquarela/ }), 'Aquarela')
    const dialog = await screen.findByRole('dialog', { name: 'Renomear música' })
    expect(dialog.closest('.md\\:hidden')).not.toBeNull()
    expect(within(main).getByRole('textbox', { name: 'Renomear Aquarela' })).toHaveClass('hidden', 'md:block')
    const field = within(dialog).getByLabelText('Nome da música')
    await userEvent.clear(field)
    expect(within(dialog).getByRole('button', { name: 'Salvar' })).toBeDisabled()
    await userEvent.type(field, 'Aquarela (Toquinho){Enter}')
    await waitFor(async () => expect((await findSongById(song.id))?.title).toBe('Aquarela (Toquinho)'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(within(main).queryByRole('textbox', { name: /Renomear/ })).not.toBeInTheDocument()

    await chooseRenameOn(await within(main).findByRole('link', { name: /Aquarela \(Toquinho\)/ }), 'Aquarela (Toquinho)')
    const inlineField = within(main).getByRole('textbox', { name: 'Renomear Aquarela (Toquinho)' })
    await userEvent.clear(inlineField)
    await userEvent.type(inlineField, 'Aquarela{Enter}')
    await waitFor(async () => expect((await findSongById(song.id))?.title).toBe('Aquarela'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('pelo menu da cifra aberta, usa o modal em qualquer tela', async () => {
    const song = await seedSong('Aquarela')
    renderAppAt(`/musica/${song.id}`)
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: 'Renomear' }))
    const dialog = await screen.findByRole('dialog', { name: 'Renomear música' })
    expect(dialog.closest('.md\\:hidden')).toBeNull()
    const field = within(dialog).getByLabelText('Nome da música')
    await userEvent.clear(field)
    await userEvent.type(field, 'Aquarela ao vivo')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }))
    await waitFor(async () => expect((await findSongById(song.id))?.title).toBe('Aquarela ao vivo'))
  })
})
