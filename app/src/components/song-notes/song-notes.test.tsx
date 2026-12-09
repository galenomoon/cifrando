import { screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { database } from '../../database/cifrando-database'
import { saveSongNote } from '../../database/song-notes-repository'
import { collectLocalChanges } from '../../sync/collect-local-changes'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedSong } from '../../test/seed-setlist'

describe('Notas da música', () => {
  beforeEach(resetDatabase)

  it('mostram a formatação no painel no lugar dos diagramas de acordes', async () => {
    const song = await seedSong('Aquarela')
    await saveSongNote(song.id, '<p><strong>Bateria</strong> começa · <mark data-color="var(--color-highlight-yellow)">82 bpm</mark></p>')
    renderAppAt(`/musica/${song.id}`)
    const inspector = await screen.findByRole('complementary', { name: 'Detalhes da música' })
    const editor = await within(inspector).findByRole('textbox', { name: 'Notas da música' })
    expect(within(editor).getByText('Bateria').tagName).toBe('STRONG')
    expect(within(editor).getByText('82 bpm').tagName).toBe('MARK')
    expect(within(inspector).queryByText('Acordes')).not.toBeInTheDocument()
    expect(within(inspector).getByRole('toolbar', { name: 'Formatação das notas' })).toBeInTheDocument()
  })

  it('sobem no sync e somem quando a música sai da biblioteca', async () => {
    const song = await seedSong('Aquarela')
    await saveSongNote(song.id, '<p>quem começa: violão</p>')
    expect((await collectLocalChanges()).songNotes).toEqual([{ songId: song.id, content: '<p>quem começa: violão</p>', updatedAt: expect.any(Number) }])
    const { deleteSong } = await import('../../database/songs-repository')
    await deleteSong(song.id)
    await waitFor(async () => expect(await database.songNotes.count()).toBe(0))
  })
})
