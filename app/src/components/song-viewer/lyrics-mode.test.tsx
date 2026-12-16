import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readLyricsMode, toggleLyricsMode } from '../../stores/lyrics-mode-store'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedShow, seedSong } from '../../test/seed-setlist'
import { openSongMoreMenu } from '../../test/song-viewer-actions'

function turnLyricsModeOff() {
  if (readLyricsMode()) toggleLyricsMode()
}

describe('Modo letra', () => {
  beforeEach(async () => {
    turnLyricsModeOff()
    await resetDatabase()
  })
  afterEach(turnLyricsModeOff)

  it('esconde os acordes e mantém seções e letra, lembrando a escolha', async () => {
    const song = await seedSong('Aquarela', 'G', '[Verso]\nG       D\nNuma folha qualquer\n(Em  C)')
    renderAppAt(`/musica/${song.id}`)
    const sheet = await screen.findByTestId('song-sheet')
    expect(within(sheet).getByRole('button', { name: 'G' })).toBeInTheDocument()
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitemcheckbox', { name: 'Modo letra' }))
    expect((await openSongMoreMenu()).getByRole('menuitemcheckbox', { name: 'Modo letra' })).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{Escape}')
    expect(within(sheet).queryByRole('button', { name: 'G' })).not.toBeInTheDocument()
    expect(within(sheet).queryByText('(Em  C)')).not.toBeInTheDocument()
    expect(within(sheet).getByText('Verso')).toBeInTheDocument()
    expect(within(sheet).getByText('Numa folha qualquer')).toBeInTheDocument()
    expect(localStorage.getItem('cifrando:lyrics-mode')).toBe('true')
  })

  it('vale também no palco, pelos ajustes do palco', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/0`)
    const slide = await screen.findByRole('region', { name: 'Música atual' })
    const sheet = within(slide).getByTestId('song-sheet')
    expect(within(sheet).getByRole('button', { name: 'D' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ajustes do palco' }))
    await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Modo letra/ }))
    expect(within(sheet).queryByRole('button', { name: 'D' })).not.toBeInTheDocument()
    expect(within(sheet).getByText('primeira letra')).toBeInTheDocument()
  })
})
