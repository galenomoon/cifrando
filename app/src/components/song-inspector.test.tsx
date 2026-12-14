import { render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { updatePreference } from '../database/preferences-repository'
import { resetDatabase } from '../test/reset-database'
import { SongInspector } from './song-inspector'
import type { ViewerSong } from './song-viewer/viewer-song'

const PREVIEW: ViewerSong = {
  origin: 'import',
  preferenceKey: 'https://www.cifraclub.com.br/toquinho/aquarela/',
  title: 'Aquarela',
  artist: 'Toquinho',
  originalKey: 'G',
  content: 'G  D\nletra',
  sourceUrl: 'https://www.cifraclub.com.br/toquinho/aquarela/',
  isSaved: false,
  setlistItemId: null,
  mediaLinks: [],
}

describe('Detalhes da música', () => {
  beforeEach(resetDatabase)

  it('na prévia, mostra tom, capo e pede para salvar antes das notas', async () => {
    await updatePreference(PREVIEW.preferenceKey, { capo: 2 })
    render(<SongInspector song={PREVIEW} />)
    const details = await screen.findByRole('complementary', { name: 'Detalhes da música' })
    expect(within(details).getByText('2ª casa')).toBeInTheDocument()
    expect(within(details).getByText('Salve a música para escrever notas nela.')).toBeInTheDocument()
    expect(within(details).queryByText(/do show/)).not.toBeInTheDocument()
  })

  it('numa música do show sem tom, mostra traços e o tom do show', async () => {
    render(<SongInspector song={{ ...PREVIEW, originalKey: '', setlistItemId: 'item' }} />)
    const details = await screen.findByRole('complementary', { name: 'Detalhes da música' })
    expect(within(details).getAllByText('—')).toHaveLength(2)
    expect(within(details).getByText('· do show')).toBeInTheDocument()
    expect(within(details).getByText('sem')).toBeInTheDocument()
    expect(await within(details).findByRole('textbox', { name: 'Notas da música' })).toBeInTheDocument()
  })
})
