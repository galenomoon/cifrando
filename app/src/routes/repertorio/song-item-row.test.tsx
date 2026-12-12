import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../../database/cifrando-database'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedShow } from '../../test/seed-setlist'

const ROW_HEIGHT = 60

function stackListRowsVertically() {
  const originalGetBoundingClientRect = Element.prototype.getBoundingClientRect
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function measureRow(this: Element) {
    if (this.tagName !== 'LI' || !this.parentElement) return originalGetBoundingClientRect.call(this)
    const top = Array.from(this.parentElement.children).indexOf(this) * ROW_HEIGHT
    return new DOMRect(0, top, 300, ROW_HEIGHT)
  })
}

describe('Música no repertório', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.restoreAllMocks())

  it('mostra “Música removida” quando a música saiu da biblioteca sem sair do repertório', async () => {
    const { setlist, songs } = await seedShow()
    await database.songs.delete(songs[0].id)
    renderAppAt(`/repertorios/${setlist.id}`)
    const list = await screen.findByRole('list')
    expect(await within(list).findByRole('link', { name: 'Música removida' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Organizar' }))
    expect(screen.getByRole('button', { name: 'Tirar Música removida do repertório' })).toBeInTheDocument()
  })

  it('destaca a música enquanto ela é arrastada pelo teclado', async () => {
    stackListRowsVertically()
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Organizar' }))
    const handle = screen.getByRole('button', { name: 'Mover Primeira' })
    handle.focus()
    await userEvent.keyboard(' ')
    await waitFor(() => expect(handle.closest('li')).toHaveClass('shadow-lg'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(handle.closest('li')).not.toHaveClass('shadow-lg'))
  })
})
