import { database } from './cifrando-database'
import type { Setlist } from './setlist'
import { listSetlists } from './setlists-repository'

export type SetlistSummary = Setlist & {
  songCount: number
  songTitles: string[]
}

export async function listSetlistSummaries(): Promise<SetlistSummary[]> {
  const [setlists, items, songs, sharedSongs] = await Promise.all([listSetlists(), database.setlistItems.toArray(), database.songs.toArray(), database.sharedSongs.toArray()])
  const titleBySongId = new Map([...sharedSongs, ...songs].map(song => [song.id, song.title]))
  return setlists.map(setlist => {
    const songItems = items
      .filter(item => item.setlistId === setlist.id && item.kind === 'song')
      .sort((first, second) => (first.position < second.position ? -1 : 1))
    return {
      ...setlist,
      songCount: songItems.length,
      songTitles: songItems.map(item => titleBySongId.get(item.songId ?? '') ?? ''),
    }
  })
}
