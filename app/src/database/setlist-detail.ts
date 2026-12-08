import { numberSetlistSongs } from '@cifrando/core'
import { database } from './cifrando-database'
import type { LibrarySong } from './library-song'
import type { Setlist, SetlistItem } from './setlist'
import { listSetlistItems } from './setlists-repository'

export type SetlistDetailItem = SetlistItem & {
  song: LibrarySong | null
  songNumber: number | null
  songTransposeOffset: number
}

export type SetlistDetail = {
  setlist: Setlist
  items: SetlistDetailItem[]
  songCount: number
}

export async function readSetlistDetail(setlistId: string): Promise<SetlistDetail | null> {
  const setlist = await database.setlists.get(setlistId)
  if (!setlist) return null
  const items = await listSetlistItems(setlistId)
  const songIds = items.flatMap(item => (item.songId ? [item.songId] : []))
  const [songs, preferences] = await Promise.all([database.songs.bulkGet(songIds), database.preferences.bulkGet(songIds)])
  const songById = new Map(songs.flatMap(song => (song ? [[song.id, song] as const] : [])))
  const transposeOffsetBySongId = new Map(preferences.flatMap(preference => (preference ? [[preference.songId, preference.transposeOffset] as const] : [])))
  const songNumbers = numberSetlistSongs(items)
  return {
    setlist,
    items: items.map(item => ({
      ...item,
      song: songById.get(item.songId ?? '') ?? null,
      songNumber: songNumbers.get(item.id) ?? null,
      songTransposeOffset: transposeOffsetBySongId.get(item.songId ?? '') ?? 0,
    })),
    songCount: songNumbers.size,
  }
}
