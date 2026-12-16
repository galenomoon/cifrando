import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addSongToSetlist, createSetlist, findSetlistById, listSetlistItems } from '../../database/setlists-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedShow, seedSong } from '../../test/seed-setlist'
import { openShowKeySheet } from '../../test/song-viewer-actions'

const ROW_HEIGHT = 60

function stackListRowsVertically() {
  const originalGetBoundingClientRect = Element.prototype.getBoundingClientRect
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function measureRow(this: Element) {
    if (this.tagName !== 'LI' || !this.parentElement) return originalGetBoundingClientRect.call(this)
    const top = Array.from(this.parentElement.children).indexOf(this) * ROW_HEIGHT
    return new DOMRect(0, top, 300, ROW_HEIGHT)
  })
}

describe('Montagem do repertório', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.restoreAllMocks())

  it('avisa quando o repertório não existe', async () => {
    renderAppAt('/repertorios/apagado')
    expect(await screen.findByText('Repertório não encontrado')).toBeInTheDocument()
  })

  it('renomeia e, sem nome, guarda "Sem nome"', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}`)
    const nameInput = await screen.findByRole('textbox', { name: 'Nome do repertório' })
    await userEvent.type(nameInput, '!')
    await expect.poll(async () => (await findSetlistById(setlist.id))?.name).toBe('Bar do Zé!')
    await userEvent.clear(nameInput)
    await expect.poll(async () => (await findSetlistById(setlist.id))?.name).toBe('Sem nome')
  })

  it('marca e limpa a data do show', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}`)
    const dateInput = await screen.findByLabelText('Data do show')
    fireEvent.change(dateInput, { target: { value: '2026-12-25' } })
    await expect.poll(async () => (await findSetlistById(setlist.id))?.eventDate).toBe('2026-12-25')
    await waitFor(() => expect(dateInput).toHaveValue('2026-12-25'))
    fireEvent.change(dateInput, { target: { value: '' } })
    await expect.poll(async () => (await findSetlistById(setlist.id))?.eventDate).toBeNull()
  })

  it('toca do começo ou a partir de uma música', async () => {
    const { setlist } = await seedShow()
    const router = renderAppAt(`/repertorios/${setlist.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Tocar a partir de Segunda' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(`/palco/${setlist.id}/1`))
    await router.navigate(`/repertorios/${setlist.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Tocar' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(`/palco/${setlist.id}/0`))
  })

  it('repertório vazio não toca nem organiza', async () => {
    const setlist = await createSetlist('Ensaio')
    renderAppAt(`/repertorios/${setlist.id}`)
    expect(await screen.findByText('Repertório vazio')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tocar' })).toBeDisabled()
    expect(screen.queryByText(/Segure uma música para anotar/)).not.toBeInTheDocument()
  })

  it('baixa o tom só neste show e explica o asterisco', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}`)
    const firstStepper = (await openShowKeySheet()).getByRole('group', { name: 'Tom neste show' })
    expect(within(firstStepper).getByRole('status')).toHaveTextContent(/^G$/)
    await userEvent.click(within(firstStepper).getByRole('button', { name: 'Baixar o tom neste show' }))
    await expect.poll(() => within(firstStepper).getByRole('status').textContent).toBe('F#*')
    await userEvent.keyboard('{Escape}')
    expect(screen.getByText(/tom definido só para este repertório/)).toBeInTheDocument()
  })

  it('música sem tom conhecido mostra o deslocamento em semitons', async () => {
    const setlist = await createSetlist('Ensaio')
    const song = await seedSong('Sem Tom', '')
    await addSongToSetlist(setlist.id, song.id)
    renderAppAt(`/repertorios/${setlist.id}`)
    const stepper = (await openShowKeySheet()).getByRole('group', { name: 'Tom neste show' })
    expect(within(stepper).getByRole('status')).toHaveTextContent('0')
    await userEvent.click(within(stepper).getByRole('button', { name: 'Subir o tom neste show' }))
    await expect.poll(() => within(stepper).getByRole('status').textContent).toBe('+1*')
  })

  it('anota uma música do show pelo menu, sem campo de nota na lista', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}`)
    const main = within(await screen.findByRole('main'))
    const firstSongLink = await main.findByRole('link', { name: 'Primeira' })
    expect(screen.queryByText('+ nota')).not.toBeInTheDocument()
    fireEvent.contextMenu(firstSongLink, { clientX: 40, clientY: 60 })
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Adicionar nota do show' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Nota desta música no show' }), '  começa só voz  {Enter}')
    await expect.poll(async () => (await listSetlistItems(setlist.id))[0].note).toBe('começa só voz')
    expect(await screen.findByText('começa só voz')).toBeInTheDocument()

    fireEvent.contextMenu(firstSongLink, { clientX: 40, clientY: 60 })
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Editar nota do show' }))
    await userEvent.clear(screen.getByRole('textbox', { name: 'Nota desta música no show' }))
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    await expect.poll(async () => (await listSetlistItems(setlist.id))[0].note).toBe('')
    await waitFor(() => expect(screen.queryByText('começa só voz')).not.toBeInTheDocument())
  })

  it('renomeia a divisória e, sem nome, volta a "Intervalo"', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}`)
    const breakInput = await screen.findByRole('textbox', { name: 'Nome da divisória' })
    await userEvent.clear(breakInput)
    await userEvent.type(breakInput, 'Bis')
    await userEvent.tab()
    await expect.poll(async () => (await listSetlistItems(setlist.id))[2].label).toBe('Bis')
    await userEvent.clear(breakInput)
    await userEvent.tab()
    await expect.poll(async () => (await listSetlistItems(setlist.id))[2].label).toBe('Intervalo')
  })

  it('arrasta a divisória pelo teclado e a tira do repertório', async () => {
    stackListRowsVertically()
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}`)
    const handle = await screen.findByRole('button', { name: 'Mover divisória Set 2' })
    handle.focus()
    await userEvent.keyboard(' ')
    await waitFor(() => expect(handle.closest('li')).toHaveClass('shadow-lg'))
    await userEvent.keyboard(' ')
    await waitFor(() => expect(handle.closest('li')).not.toHaveClass('shadow-lg'))
    expect((await listSetlistItems(setlist.id)).map(item => item.label || item.kind)).toEqual(['song', 'song', 'Set 2', 'song'])
    handle.focus()
    await userEvent.keyboard(' ')
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard(' ')
    await expect.poll(async () => (await listSetlistItems(setlist.id)).map(item => item.label || item.kind)).toEqual(['song', 'song', 'song', 'Set 2'])
    await userEvent.click(screen.getByRole('button', { name: 'Tirar a divisória Set 2' }))
    await expect.poll(async () => (await listSetlistItems(setlist.id)).length).toBe(3)
  })
})
