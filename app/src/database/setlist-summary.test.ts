import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { database } from './cifrando-database'
import type { SetlistItem } from './setlist'
import { createSetlist } from './setlists-repository'
import { listSetlistSummaries } from './setlist-summary'

function buildItem(id: string, setlistId: string, position: string, songId: string | null): SetlistItem {
  return { id, setlistId, position, kind: songId ? 'song' : 'break', songId, label: '', note: '', transposeOverride: null, addedById: null, updatedAt: 1, dirty: 0 }
}

describe('resumo dos repertórios', () => {
  beforeEach(resetDatabase)

  it('conta as músicas na ordem do repertório, incluindo as de outros membros', async () => {
    const setlist = await createSetlist('Show')
    await database.sharedSongs.put({ id: 'da-bia', sourceUrl: null, title: 'Da Bia', artist: 'Bia', originalKey: 'C', content: 'C', origin: 'own', forkOfId: null, visibility: 'private', mediaLinks: [], authorUsername: null, needsContent: 0, savedAt: 1, updatedAt: 1, dirty: 0 })
    await database.setlistItems.bulkPut([
      buildItem('a', setlist.id, 'c', 'sumiu'),
      buildItem('b', setlist.id, 'a', 'da-bia'),
      buildItem('c', setlist.id, 'z', null),
      buildItem('d', setlist.id, 'm', 'da-bia'),
      { ...buildItem('e', setlist.id, 'n', null), kind: 'song' },
      buildItem('f', 'outro', 'a', 'da-bia'),
    ])
    const [summary] = await listSetlistSummaries()
    expect(summary).toMatchObject({ name: 'Show', songCount: 4, songTitles: ['Da Bia', '', 'Da Bia', ''] })
  })
})
