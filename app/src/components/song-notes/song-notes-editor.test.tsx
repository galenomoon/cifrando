import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../../database/cifrando-database'
import { findSongNote } from '../../database/song-notes-repository'
import { resetDatabase } from '../../test/reset-database'
import SongNotesEditor from './song-notes-editor'

function readNotesTextbox() {
  return screen.getByRole('textbox', { name: 'Notas da música' })
}

async function pickFromColorMenu(menuLabel: string, colorLabel: string) {
  await userEvent.click(screen.getByRole('button', { name: menuLabel }))
  const menu = screen.getByRole('menu', { name: menuLabel })
  await userEvent.click(within(menu).getByRole('menuitemradio', { name: colorLabel }))
  expect(screen.queryByRole('menu', { name: menuLabel })).not.toBeInTheDocument()
}

describe('Editor das notas da música', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.restoreAllMocks())

  it('marca no menu a cor de texto e o destaque do trecho', async () => {
    render(<SongNotesEditor songId="aquarela" content={'<p><mark data-color="var(--color-highlight-yellow)"><span style="color: var(--color-note-red)">82 bpm</span></mark></p>'} />)
    await userEvent.click(screen.getByRole('button', { name: 'Destaque' }))
    const highlightMenu = screen.getByRole('menu', { name: 'Destaque' })
    expect(within(highlightMenu).getByRole('menuitemradio', { name: 'Amarelo' })).toHaveAttribute('aria-checked', 'true')
    expect(within(highlightMenu).getByRole('menuitemradio', { name: 'Sem destaque' })).toHaveTextContent('∅')
    await userEvent.click(screen.getByRole('button', { name: 'Destaque' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cor do texto' }))
    const textMenu = screen.getByRole('menu', { name: 'Cor do texto' })
    expect(within(textMenu).getByRole('menuitemradio', { name: 'Vermelho' })).toHaveAttribute('aria-checked', 'true')
    expect(within(textMenu).getByRole('menuitemradio', { name: 'Padrão' })).toHaveTextContent('A')
  })

  it('destaque sem cor própria conta como amarelo', async () => {
    render(<SongNotesEditor songId="aquarela" content="<p>82 bpm</p>" />)
    act(() => readNotesTextbox().focus())
    await userEvent.keyboard('{Control>}{Shift>}h{/Shift}{/Control}')
    await userEvent.click(screen.getByRole('button', { name: 'Destaque' }))
    expect(screen.getByRole('menuitemradio', { name: 'Amarelo' })).toHaveAttribute('aria-checked', 'true')
  })

  it('aplica e tira formatação pela barra e guarda as notas ao sair do campo', async () => {
    render(<SongNotesEditor songId="aquarela" content="<p>quem começa</p>" />)
    for (const label of ['Negrito (Cmd+B)', 'Itálico (Cmd+I)', 'Sublinhado (Cmd+U)', 'Riscado']) {
      await userEvent.click(screen.getByRole('button', { name: label }))
      expect(screen.getByRole('button', { name: label })).toHaveAttribute('aria-pressed', 'true')
    }
    await pickFromColorMenu('Destaque', 'Verde')
    await pickFromColorMenu('Destaque', 'Sem destaque')
    await pickFromColorMenu('Cor do texto', 'Azul')
    await pickFromColorMenu('Cor do texto', 'Padrão')
    for (const label of ['Título', 'Lista', 'Lista numerada', 'Checklist', 'Limpar formatação']) {
      await userEvent.click(screen.getByRole('button', { name: label }))
    }
    expect(screen.getByRole('button', { name: 'Título' })).toHaveAttribute('aria-pressed', 'false')
    act(() => readNotesTextbox().blur())
    await expect.poll(async () => (await findSongNote('aquarela'))?.content).toContain('<p>quem começa</p>')
  })

  it('guarda as notas sozinho depois de uma pausa e deixa vazio quando apagadas', async () => {
    render(<SongNotesEditor songId="aquarela" content="<p>x</p>" />)
    await userEvent.click(screen.getByRole('button', { name: 'Título' }))
    await expect.poll(async () => (await findSongNote('aquarela'))?.content).toContain('<h2>x</h2>')
    await userEvent.click(screen.getByRole('button', { name: 'Limpar formatação' }))
    await userEvent.click(screen.getByRole('button', { name: 'Título' }))
    expect(readNotesTextbox()).toHaveTextContent('x')
  })

  it('mostra as notas que chegam de outro aparelho', async () => {
    const { rerender } = render(<SongNotesEditor songId="aquarela" content="<p>antes</p>" />)
    rerender(<SongNotesEditor songId="aquarela" content="<p>depois</p>" />)
    expect(readNotesTextbox()).toHaveTextContent('depois')
    rerender(<SongNotesEditor songId="aquarela" content="" />)
    expect(readNotesTextbox()).not.toHaveTextContent('depois')
  })

  it('apagar tudo guarda as notas vazias', async () => {
    await database.songNotes.put({ songId: 'aquarela', content: '<p>x</p>', updatedAt: 1, dirty: 0 })
    render(<SongNotesEditor songId="aquarela" content="<p>x</p>" />)
    act(() => readNotesTextbox().focus())
    await userEvent.keyboard('{Control>}a{/Control}{Backspace}')
    act(() => readNotesTextbox().blur())
    await expect.poll(async () => (await findSongNote('aquarela'))?.content).toBe('')
  })

  it('não troca o texto enquanto a pessoa escreve', async () => {
    const { rerender } = render(<SongNotesEditor songId="aquarela" content="<p>minha</p>" />)
    act(() => readNotesTextbox().focus())
    rerender(<SongNotesEditor songId="aquarela" content="<p>de fora</p>" />)
    expect(readNotesTextbox()).toHaveTextContent('minha')
    act(() => readNotesTextbox().blur())
    await userEvent.click(screen.getByRole('button', { name: 'Título' }))
    rerender(<SongNotesEditor songId="aquarela" content="<p>de novo</p>" />)
    expect(readNotesTextbox()).toHaveTextContent('minha')
  })

  it('falha ao guardar não quebra o editor', async () => {
    const put = vi.spyOn(database.songNotes, 'put').mockRejectedValue(new Error('disco cheio'))
    render(<SongNotesEditor songId="aquarela" content="<p>x</p>" />)
    await userEvent.click(screen.getByRole('button', { name: 'Título' }))
    act(() => readNotesTextbox().blur())
    await expect.poll(() => put.mock.calls.length).toBe(1)
    expect(readNotesTextbox()).toHaveTextContent('x')
  })
})
