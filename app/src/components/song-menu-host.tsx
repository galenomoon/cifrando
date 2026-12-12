import { useLiveQuery } from 'dexie-react-hooks'
import { useSyncExternalStore } from 'react'
import { findSongById } from '../database/songs-repository'
import { readSongMenuRequest, subscribeToSongMenu } from '../stores/song-menu-store'
import { SongMenu } from './song-menu'

export function SongMenuHost() {
  const request = useSyncExternalStore(subscribeToSongMenu, readSongMenuRequest)
  const song = useLiveQuery(() => (request ? findSongById(request.songId) : undefined), [request?.songId])
  if (!request || !song) return null
  return <SongMenu key={`${request.songId}-${request.x}-${request.y}`} song={song} request={request} />
}
