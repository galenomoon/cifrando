import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { database } from '../database/cifrando-database'
import { updatePreference } from '../database/preferences-repository'
import { readCurrentToast } from '../stores/toast-store'
import { resetDatabase } from '../test/reset-database'
import { StatusBarSongControls } from './status-bar-song-controls'
import type { ViewerSong } from './song-viewer/viewer-song'

const SONG: ViewerSong = {
  origin: 'import',
  preferenceKey: 'aquarela',
  title: 'Aquarela',
  artist: 'Toquinho',
  originalKey: 'G',
  content: 'G  D\nletra',
  sourceUrl: null,
  isSaved: true,
  setlistItemId: null,
  mediaLinks: [],
}

describe('Controles da música na barra de status', () => {
  beforeEach(resetDatabase)

  it('sobe meio tom, mostrando o deslocamento', async () => {
    render(<StatusBarSongControls song={SONG} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Tom G' }))
    expect(await screen.findByRole('button', { name: /^Tom .+ \(\+1\)$/ })).toBeInTheDocument()
  })

  it('avança a casa do capo e volta para sem capo depois da última', async () => {
    await updatePreference(SONG.preferenceKey, { capo: 10 })
    render(<StatusBarSongControls song={SONG} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Capo 10' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Capo 11' }))
    expect(await screen.findByRole('button', { name: 'Capo 0' })).toBeInTheDocument()
  })

  it('alterna entre uma, duas colunas e automático', async () => {
    render(<StatusBarSongControls song={SONG} />)
    await userEvent.click(await screen.findByRole('button', { name: '1 coluna' }))
    await userEvent.click(await screen.findByRole('button', { name: '2 colunas' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Colunas: auto' }))
    expect(await screen.findByRole('button', { name: '1 coluna' })).toBeInTheDocument()
  })

  it('sem tom original, mostra traço', async () => {
    render(<StatusBarSongControls song={{ ...SONG, originalKey: '' }} />)
    expect(await screen.findByRole('button', { name: 'Tom —' })).toBeInTheDocument()
  })

  it('no show sem permissão de edição, explica quem define o tom', async () => {
    await database.setlistItems.add({ id: 'item', setlistId: 'sumiu', position: 'V', kind: 'song', songId: 'aquarela', label: '', note: '', transposeOverride: null, addedById: null, updatedAt: 1, dirty: 0 })
    render(<StatusBarSongControls song={{ ...SONG, setlistItemId: 'item' }} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Tom do show G' }))
    expect(readCurrentToast()?.message).toBe('O tom deste show é definido por quem edita o repertório')
  })
})
