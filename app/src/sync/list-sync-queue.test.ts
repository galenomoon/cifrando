import { beforeEach, describe, expect, it } from 'vitest'
import { database } from '../database/cifrando-database'
import { recordDeletions } from '../database/record-deletions'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'
import { countPendingChanges } from './count-pending-changes'
import { listSyncQueue } from './list-sync-queue'

const PREFERENCE = { transposeOffset: 1, capo: 0, fontSize: 15, columns: 'one' as const, simplify: false, scrollSpeed: 1, tempo: 0, beatsPerBar: 4 as const, dirty: 1 as const }

describe('fila de envio', () => {
  beforeEach(resetDatabase)

  it('não conta ajustes de música que nunca vão ser enviados', async () => {
    await database.preferences.put({ songId: 'so-aberta-sem-salvar', ...PREFERENCE, updatedAt: 5 })
    expect(await countPendingChanges()).toBe(0)
    expect(await listSyncQueue()).toEqual([])
  })

  it('lista o que vai subir, mais recente primeiro, com o nome de cada coisa', async () => {
    const song = await seedSong('Oceano')
    await database.songs.update(song.id, { dirty: 0 })
    await database.preferences.put({ songId: song.id, ...PREFERENCE, updatedAt: 10 })
    await database.songNotes.put({ songId: song.id, content: 'entrar suave', updatedAt: 20, dirty: 1 })
    await recordDeletions('setlist', ['velho'])
    await database.setlists.put({ id: 'show', name: 'Bar do Zé', eventDate: null, notes: '', createdAt: 1, updatedAt: 1, role: 'owner', members: [], dirty: 0 })
    await database.setlistItems.put({ id: 'item', setlistId: 'show', position: 'a', kind: 'song', songId: song.id, label: '', note: '', transposeOverride: null, addedById: null, updatedAt: 1, dirty: 1 })
    const entries = await listSyncQueue()
    expect(entries.map(({ kind, title }) => ({ kind, title }))).toEqual([
      { kind: 'deletion', title: 'Repertório' },
      { kind: 'songNote', title: 'Oceano' },
      { kind: 'preference', title: 'Oceano' },
      { kind: 'setlistItem', title: 'Bar do Zé' },
    ])
    expect(await countPendingChanges()).toBe(4)
  })
})
