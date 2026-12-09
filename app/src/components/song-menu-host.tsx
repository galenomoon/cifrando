import { useLiveQuery } from 'dexie-react-hooks'
import { useSyncExternalStore } from 'react'
import { findSongById } from '../database/songs-repository'
import { readSongMenuRequest, subscribeToSongMenu } from '../stores/song-menu-store'
import { SongMenu } from './song-menu'

export function SongMenuHost() {
  const request = useSyncExternalStore(subscribeToSongMenu, readSongMenuRequest)
  const song = useLiveQuery(async () => (request ? ((await findSongById(request.songId)) ?? null) : null), [request?.songId])
  if (!request || !song || song.id !== request.songId) return null
  return <SongMenu key={`${request.songId}-${request.x}-${request.y}`} song={song} request={request} />
}
