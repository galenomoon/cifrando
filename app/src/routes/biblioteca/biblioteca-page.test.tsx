import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { updatePreference } from '../../database/preferences-repository'
import { saveImportedSong } from '../../database/songs-repository'
import { AQUARELA_SONG, AQUARELA_URL } from '../../test/mock-cifra-club'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

describe('Biblioteca', () => {
  beforeEach(resetDatabase)

  it('lista as músicas salvas com o tom em que você toca', async () => {
    const song = await saveImportedSong({ sourceUrl: AQUARELA_URL, title: 'Aquarela', artist: 'Toquinho', originalKey: 'G', content: AQUARELA_SONG.content })
    await updatePreference(song.id, { transposeOffset: 2 })
    renderAppAt('/')
    const links = await screen.findAllByRole('link', { name: /Aquarela/ })
    expect(links.length).toBeGreaterThan(0)
    expect(screen.getAllByText('A').length).toBeGreaterThan(0)
  })

  it('mostra estado vazio sem músicas', async () => {
    renderAppAt('/')
    expect(await screen.findByText('Biblioteca vazia')).toBeInTheDocument()
  })
})
