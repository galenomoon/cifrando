import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'
import { database } from './cifrando-database'
import { listSetlistItems } from './setlists-repository'
import { readSetlistSong } from './setlist-song'

describe('música dentro do repertório', () => {
  beforeEach(resetDatabase)

  it('mostra posição e vizinhas, avisando quando a vizinha foi removida', async () => {
    const { setlist, songs } = await seedShow()
    const items = await listSetlistItems(setlist.id)
    await database.songs.delete(songs[0].id)
    expect(await readSetlistSong(setlist.id, items[1].id)).toMatchObject({
      song: { title: 'Segunda' },
      previous: { itemId: items[0].id, title: 'Música removida' },
      next: { itemId: items[3].id, title: 'Terceira' },
      number: 2,
      total: 3,
    })
  })

  it('a última música não tem próxima e vizinha sem música não vira link', async () => {
    const { setlist } = await seedShow()
    const items = await listSetlistItems(setlist.id)
    await database.setlistItems.update(items[1].id, { songId: null })
    expect(await readSetlistSong(setlist.id, items[3].id)).toMatchObject({ previous: null, next: null, number: 3 })
  })

  it('não abre repertório, item, divisória ou música que não existem', async () => {
    const { setlist, songs } = await seedShow()
    const items = await listSetlistItems(setlist.id)
    expect(await readSetlistSong('inexistente', items[0].id)).toBeNull()
    expect(await readSetlistSong(setlist.id, 'inexistente')).toBeNull()
    expect(await readSetlistSong(setlist.id, items[2].id)).toBeNull()
    await database.songs.delete(songs[0].id)
    expect(await readSetlistSong(setlist.id, items[0].id)).toBeNull()
  })
})
