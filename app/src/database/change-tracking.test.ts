import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'
import { database } from './cifrando-database'
import { updatePreference } from './preferences-repository'
import { deleteSetlist, listSetlistItems, moveSetlistItem, removeSetlistItem, updateSetlist } from './setlists-repository'
import { deleteSong } from './songs-repository'

async function readDeletionKeys() {
  return (await database.deletions.toArray()).map(deletion => `${deletion.entity}:${deletion.id}`).sort()
}

describe('rastreamento de mudanças para o sync', () => {
  beforeEach(resetDatabase)

  it('tudo que é criado nasce pendente de envio', async () => {
    await seedShow()
    expect(await database.songs.where('dirty').equals(1).count()).toBe(3)
    expect(await database.setlists.where('dirty').equals(1).count()).toBe(1)
    expect(await database.setlistItems.where('dirty').equals(1).count()).toBe(4)
  })

  it('editar marca de novo como pendente e atualiza a hora', async () => {
    const { setlist, songs } = await seedShow()
    await database.setlists.update(setlist.id, { dirty: 0, updatedAt: 1 })
    await database.setlistItems.toCollection().modify({ dirty: 0, updatedAt: 1 })
    await updateSetlist(setlist.id, { name: 'Outro' })
    const [firstItem] = await listSetlistItems(setlist.id)
    await moveSetlistItem(firstItem.id, 2)
    await updatePreference(songs[0].id, { capo: 2 })
    expect(await database.setlists.get(setlist.id)).toMatchObject({ dirty: 1 })
    expect((await database.setlists.get(setlist.id))!.updatedAt).toBeGreaterThan(1)
    expect(await database.setlistItems.get(firstItem.id)).toMatchObject({ dirty: 1 })
    expect(await database.preferences.get(songs[0].id)).toMatchObject({ capo: 2, dirty: 1 })
  })

  it('apagar registra a exclusão de tudo que saiu', async () => {
    const { setlist, songs } = await seedShow()
    const items = await listSetlistItems(setlist.id)
    await removeSetlistItem(items[2].id)
    await deleteSong(songs[0].id)
    expect(await readDeletionKeys()).toEqual(
      [`preference:${songs[0].id}`, `setlistItem:${items[0].id}`, `setlistItem:${items[2].id}`, `song:${songs[0].id}`].sort(),
    )
    await deleteSetlist(setlist.id)
    expect(await readDeletionKeys()).toContain(`setlist:${setlist.id}`)
    expect(await readDeletionKeys()).toContain(`setlistItem:${items[3].id}`)
  })
})
