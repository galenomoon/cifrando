import { buildChordModel } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { listSongsByTitle } from '../database/songs-repository'

export function useLibraryChordModel() {
  const songs = useLiveQuery(listSongsByTitle, [])
  return useMemo(() => buildChordModel((songs ?? []).map(song => song.content)), [songs])
}
