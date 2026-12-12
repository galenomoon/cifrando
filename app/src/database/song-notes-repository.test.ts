import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { database } from './cifrando-database'
import { findSongNote, saveSongNote } from './song-notes-repository'

describe('notas da música', () => {
  beforeEach(resetDatabase)

  it('guarda a nota e marca para enviar', async () => {
    await saveSongNote('musica', '<p>capo na 2</p>')
    expect(await findSongNote('musica')).toMatchObject({ content: '<p>capo na 2</p>', dirty: 1 })
  })

  it('nota igual não muda a data nem volta a ficar pendente', async () => {
    await saveSongNote('musica', '<p>capo na 2</p>')
    await database.songNotes.update('musica', { dirty: 0 })
    const before = await findSongNote('musica')
    await saveSongNote('musica', '<p>capo na 2</p>')
    expect(await findSongNote('musica')).toEqual(before)
  })
})
