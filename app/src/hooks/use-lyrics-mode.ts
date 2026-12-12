import { useSyncExternalStore } from 'react'
import { readLyricsMode, subscribeToLyricsMode } from '../stores/lyrics-mode-store'

export function useLyricsMode() {
  return useSyncExternalStore(subscribeToLyricsMode, readLyricsMode)
}
