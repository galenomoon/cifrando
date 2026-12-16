import { useLiveQuery } from 'dexie-react-hooks'
import { useSyncExternalStore } from 'react'
import { findSongById } from '../database/songs-repository'
import { readSongMenuRequest, subscribeToSongMenu } from '../stores/song-menu-store'
import { ReadingMenu } from './song-viewer/reading-menu'
import { SongMenu } from './song-menu'

async function findMenuSong(songId: string) {
  return { songId, song: (await findSongById(songId)) ?? null }
}

export function SongMenuHost() {
  const request = useSyncExternalStore(subscribeToSongMenu, readSongMenuRequest)
  const lookup = useLiveQuery(() => findMenuSong(request?.songId ?? ''), [request?.songId])
  if (!request || lookup?.songId !== request.songId) return null
  const menuKey = `${request.songId}-${request.x}-${request.y}`
  if (lookup.song) return <SongMenu key={menuKey} song={lookup.song} request={request} />
  if (request.reading) return <ReadingMenu key={menuKey} request={request} reading={request.reading} />
  return null
}
