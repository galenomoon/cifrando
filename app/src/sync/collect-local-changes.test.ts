import { beforeEach, describe, expect, it } from 'vitest'
import { database } from '../database/cifrando-database'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'
import { collectLocalChanges } from './collect-local-changes'

const PREFERENCE = { transposeOffset: 1, capo: 0, fontSize: 15, columns: 'one' as const, simplify: false, scrollSpeed: 1, tempo: 0, beatsPerBar: 4 as const, updatedAt: 5, dirty: 1 as const }
const SETLIST = { name: 'Show', eventDate: null, notes: '', createdAt: 1, updatedAt: 5, members: [], dirty: 1 as const }
const ITEM = { position: 'a', kind: 'song' as const, songId: null, label: '', note: '', transposeOverride: null, addedById: null, updatedAt: 5, dirty: 1 as const }

describe('coletar mudanças locais', () => {
  beforeEach(resetDatabase)

  it('envia só preferências e notas de músicas conhecidas e só repertórios que a conta pode editar', async () => {
    const song = await seedSong('Minha')
    await database.sharedSongs.put({ ...song, id: 'da-bia', sourceUrl: null, dirty: 0 })
    await database.preferences.bulkPut([
      { songId: song.id, ...PREFERENCE },
      { songId: 'da-bia', ...PREFERENCE },
      { songId: 'apagada', ...PREFERENCE },
    ])
    await database.songNotes.bulkPut([
      { songId: song.id, content: 'nota', updatedAt: 5, dirty: 1 },
      { songId: 'apagada', content: 'nota', updatedAt: 5, dirty: 1 },
    ])
    await database.setlists.bulkPut([
      { id: 'meu', ...SETLIST, role: 'owner' },
      { id: 'so-leitura', ...SETLIST, role: 'viewer' },
    ])
    await database.setlistItems.bulkPut([
      { id: 'item-meu', setlistId: 'meu', ...ITEM },
      { id: 'item-so-leitura', setlistId: 'so-leitura', ...ITEM },
    ])
    const changes = await collectLocalChanges()
    expect(changes.songs.map(changed => changed.id)).toEqual([song.id])
    expect(changes.preferences.map(preference => preference.songId).sort()).toEqual([song.id, 'da-bia'].sort())
    expect(changes.preferences[0]).not.toHaveProperty('dirty')
    expect(changes.songNotes).toEqual([{ songId: song.id, content: 'nota', updatedAt: 5 }])
    expect(changes.setlists.map(setlist => setlist.id)).toEqual(['meu'])
    expect(changes.setlistItems.map(item => item.id)).toEqual(['item-meu'])
  })
})
