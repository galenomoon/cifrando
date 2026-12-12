import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import {
  addBreakToSetlist,
  addSongToSetlist,
  countSetlistsWithSong,
  createSetlist,
  deleteSetlist,
  duplicateSetlist,
  findSetlistById,
  listSetlistItems,
  listSetlists,
  moveSetlistItem,
  removeSetlistItem,
  shiftSetlistItemTranspose,
  updateSetlist,
  updateSetlistItem,
} from './setlists-repository'
import { deleteSong, saveImportedSong } from './songs-repository'

async function saveSong(slug: string) {
  return saveImportedSong({ sourceUrl: `https://www.cifraclub.com.br/x/${slug}/`, title: slug, artist: 'X', originalKey: 'C', content: 'C' })
}

async function readItemSongIds(setlistId: string) {
  return (await listSetlistItems(setlistId)).map(item => item.songId ?? `[${item.label}]`)
}

describe('setlists repository', () => {
  beforeEach(resetDatabase)

  it('cria repertório e adiciona músicas no fim, sem repetir', async () => {
    const setlist = await createSetlist('Bar do Zé')
    expect(await findSetlistById(setlist.id)).toEqual(setlist)
    const first = await saveSong('um')
    const second = await saveSong('dois')
    await addSongToSetlist(setlist.id, first.id)
    await addSongToSetlist(setlist.id, second.id)
    expect(await addSongToSetlist(setlist.id, first.id)).toBe('already-in-setlist')
    expect(await readItemSongIds(setlist.id)).toEqual([first.id, second.id])
  })

  it('adiciona divisória na ordem', async () => {
    const setlist = await createSetlist()
    const song = await saveSong('um')
    await addSongToSetlist(setlist.id, song.id)
    await addBreakToSetlist(setlist.id, 'Set 2')
    expect(await readItemSongIds(setlist.id)).toEqual([song.id, '[Set 2]'])
  })

  it('reordena um item', async () => {
    const setlist = await createSetlist()
    const songs = await Promise.all(['um', 'dois', 'tres'].map(saveSong))
    for (const song of songs) await addSongToSetlist(setlist.id, song.id)
    const items = await listSetlistItems(setlist.id)
    await moveSetlistItem(items[2].id, 0)
    expect(await readItemSongIds(setlist.id)).toEqual([songs[2].id, songs[0].id, songs[1].id])
    await moveSetlistItem(items[2].id, 2)
    expect(await readItemSongIds(setlist.id)).toEqual([songs[0].id, songs[1].id, songs[2].id])
  })

  it('ignora mover item que não existe', async () => {
    await expect(moveSetlistItem('nada', 0)).resolves.toBeUndefined()
  })

  it('guarda tom do show e nota', async () => {
    const setlist = await createSetlist()
    const song = await saveSong('um')
    await addSongToSetlist(setlist.id, song.id)
    const [item] = await listSetlistItems(setlist.id)
    await updateSetlistItem(item.id, { transposeOverride: -2, note: 'só voz' })
    expect((await listSetlistItems(setlist.id))[0]).toMatchObject({ transposeOverride: -2, note: 'só voz' })
  })

  it('duplica com os itens e apaga sem deixar itens órfãos', async () => {
    const setlist = await createSetlist('Show')
    const song = await saveSong('um')
    await addSongToSetlist(setlist.id, song.id)
    const copy = await duplicateSetlist(setlist.id)
    expect(copy.name).toBe('Show (cópia)')
    expect(await readItemSongIds(copy.id)).toEqual([song.id])
    await deleteSetlist(setlist.id)
    expect(await listSetlistItems(setlist.id)).toEqual([])
    expect((await listSetlists()).map(item => item.id)).toEqual([copy.id])
  })

  it('não duplica repertório inexistente', async () => {
    await expect(duplicateSetlist('nada')).rejects.toThrow('Repertório não encontrado para duplicar')
  })

  it('remove item e renomeia', async () => {
    const setlist = await createSetlist()
    await addBreakToSetlist(setlist.id, 'Bis')
    const [item] = await listSetlistItems(setlist.id)
    await removeSetlistItem(item.id)
    await updateSetlist(setlist.id, { name: 'Sarau', eventDate: '2026-12-20' })
    expect(await listSetlistItems(setlist.id)).toEqual([])
    expect((await listSetlists())[0]).toMatchObject({ name: 'Sarau', eventDate: '2026-12-20' })
  })

  it('remover a música da biblioteca tira dos repertórios', async () => {
    const song = await saveSong('um')
    const first = await createSetlist()
    const second = await createSetlist()
    await addSongToSetlist(first.id, song.id)
    await addSongToSetlist(second.id, song.id)
    expect(await countSetlistsWithSong(song.id)).toBe(2)
    await deleteSong(song.id)
    expect(await listSetlistItems(first.id)).toEqual([])
    expect(await countSetlistsWithSong(song.id)).toBe(0)
  })

  it('tom do show parte do tom da música e depois acumula; item removido é ignorado', async () => {
    const setlist = await createSetlist()
    const song = await saveSong('um')
    await addSongToSetlist(setlist.id, song.id)
    const [item] = await listSetlistItems(setlist.id)
    await shiftSetlistItemTranspose(item.id, 1, 2)
    await shiftSetlistItemTranspose(item.id, 1, 2)
    expect((await listSetlistItems(setlist.id))[0].transposeOverride).toBe(4)
    await expect(shiftSetlistItemTranspose('inexistente', 1, 0)).resolves.toBeUndefined()
  })
})
