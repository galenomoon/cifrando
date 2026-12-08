import { resolveShowTransposeOffset } from '@cifrando/core'
import { DEFAULT_PREFERENCE } from '../constants/default-preference'
import { database } from './cifrando-database'
import type { LibrarySong } from './library-song'
import type { Setlist, SetlistItem } from './setlist'
import { listSetlistItems } from './setlists-repository'

export type StageEntry = SetlistItem & {
  song: LibrarySong | null
  transposeOffset: number
  songTransposeOffset: number
  capo: number
  simplify: boolean
  scrollSpeed: number
}

export type StageSetlist = {
  setlist: Setlist
  entries: StageEntry[]
}

export async function readStageSetlist(setlistId: string): Promise<StageSetlist | null> {
  const setlist = await database.setlists.get(setlistId)
  if (!setlist) return null
  const items = await listSetlistItems(setlistId)
  const songIds = items.flatMap(item => (item.songId ? [item.songId] : []))
  const [songs, preferences] = await Promise.all([database.songs.bulkGet(songIds), database.preferences.bulkGet(songIds)])
  const songById = new Map(songs.flatMap(song => (song ? [[song.id, song] as const] : [])))
  const preferenceBySongId = new Map(preferences.flatMap(preference => (preference ? [[preference.songId, preference] as const] : [])))
  const entries = items
    .filter(item => item.kind === 'break' || songById.has(item.songId ?? ''))
    .map(item => {
      const preference = { ...DEFAULT_PREFERENCE, ...preferenceBySongId.get(item.songId ?? '') }
      return {
        ...item,
        song: songById.get(item.songId ?? '') ?? null,
        transposeOffset: resolveShowTransposeOffset(item.transposeOverride, preference.transposeOffset),
        songTransposeOffset: preference.transposeOffset,
        capo: preference.capo,
        simplify: preference.simplify,
        scrollSpeed: preference.scrollSpeed,
      }
    })
  return { setlist, entries }
}
