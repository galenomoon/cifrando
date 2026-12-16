import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'
import { database } from './cifrando-database'
import { updateSetlistItem, listSetlistItems } from './setlists-repository'
import { readStageSetlist } from './stage-setlist'

describe('repertório no palco', () => {
  beforeEach(resetDatabase)

  it('repertório que não existe não abre no palco', async () => {
    expect(await readStageSetlist('inexistente')).toBeNull()
  })

  it('junta as preferências de cada música, respeita o tom do show e pula músicas que sumiram', async () => {
    const { setlist, songs } = await seedShow()
    await database.preferences.put({ songId: songs[0].id, transposeOffset: 2, capo: 3, fontSize: 20, columns: 'two', simplify: true, scrollSpeed: 1.5, tempo: 0, beatsPerBar: 4, updatedAt: 1, dirty: 0 })
    const items = await listSetlistItems(setlist.id)
    await updateSetlistItem(items[1].id, { transposeOverride: -1 })
    await database.songs.delete(songs[2].id)
    await database.setlistItems.add({ ...items[0], id: 'musica-sem-id', position: 'zz', songId: null })
    const stage = await readStageSetlist(setlist.id)
    expect(stage?.entries.map(entry => ({ kind: entry.kind, title: entry.song?.title ?? null, transposeOffset: entry.transposeOffset, capo: entry.capo, columns: entry.columns }))).toEqual([
      { kind: 'song', title: 'Primeira', transposeOffset: 2, capo: 3, columns: 'two' },
      { kind: 'song', title: 'Segunda', transposeOffset: -1, capo: 0, columns: 'one' },
      { kind: 'break', title: null, transposeOffset: 0, capo: 0, columns: 'one' },
    ])
  })
})
