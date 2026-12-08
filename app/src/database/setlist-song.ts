import { findNeighborSongItems } from '@cifrando/core'
import type { SongNeighbors } from '@cifrando/core'
import { database } from './cifrando-database'
import type { LibrarySong } from './library-song'
import type { Setlist, SetlistItem } from './setlist'
import { findSongForSetlist } from './find-songs-for-setlist'
import { listSetlistItems } from './setlists-repository'

export type NeighborSongLink = {
  itemId: string
  title: string
}

export type SetlistSong = {
  setlist: Setlist
  item: SetlistItem
  song: LibrarySong
  previous: NeighborSongLink | null
  next: NeighborSongLink | null
  number: number
  total: number
}

async function describeNeighbor(item: SetlistItem | null): Promise<NeighborSongLink | null> {
  if (!item?.songId) return null
  const song = await findSongForSetlist(item.songId)
  return { itemId: item.id, title: song?.title ?? 'Música removida' }
}

export async function readSetlistSong(setlistId: string, itemId: string): Promise<SetlistSong | null> {
  const [setlist, items] = await Promise.all([database.setlists.get(setlistId), listSetlistItems(setlistId)])
  const item = items.find(candidate => candidate.id === itemId)
  if (!setlist || !item?.songId) return null
  const song = await findSongForSetlist(item.songId)
  if (!song) return null
  const neighbors: SongNeighbors<SetlistItem> = findNeighborSongItems(items, itemId)
  return {
    setlist,
    item,
    song,
    previous: await describeNeighbor(neighbors.previous),
    next: await describeNeighbor(neighbors.next),
    number: neighbors.number,
    total: neighbors.total,
  }
}
