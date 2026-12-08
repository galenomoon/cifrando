import { useSyncExternalStore } from 'react'
import { readPreviewSong, subscribeToPreviewSongs } from '../stores/preview-songs-store'

export function usePreviewSong(sourceUrl: string | null) {
  return useSyncExternalStore(subscribeToPreviewSongs, () => readPreviewSong(sourceUrl))
}
