import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'
import { database } from './cifrando-database'
import { readSetlistDetail } from './setlist-detail'

describe('detalhe do repertório', () => {
  beforeEach(resetDatabase)

  it('repertório que não existe não tem detalhe', async () => {
    expect(await readSetlistDetail('inexistente')).toBeNull()
  })

  it('numera só as músicas, usa o tom salvo de cada uma e marca as que sumiram', async () => {
    const { setlist, songs } = await seedShow()
    await database.preferences.put({ songId: songs[0].id, transposeOffset: 2, capo: 0, fontSize: 15, columns: 'one', simplify: false, scrollSpeed: 1, tempo: 0, beatsPerBar: 4, updatedAt: 1, dirty: 0 })
    await database.songs.delete(songs[2].id)
    const detail = await readSetlistDetail(setlist.id)
    expect(detail?.songCount).toBe(3)
    expect(detail?.items.map(item => [item.song?.title ?? null, item.songNumber, item.songTransposeOffset])).toEqual([
      ['Primeira', 1, 2],
      ['Segunda', 2, 0],
      [null, null, 0],
      [null, 3, 0],
    ])
  })
})
