import { createPersistedToggle } from './create-persisted-toggle'

const lyricsMode = createPersistedToggle('cifrando:lyrics-mode', false)

export const readLyricsMode = lyricsMode.read
export const toggleLyricsMode = lyricsMode.toggle
export const subscribeToLyricsMode = lyricsMode.subscribe
