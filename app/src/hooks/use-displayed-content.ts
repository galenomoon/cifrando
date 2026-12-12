import { stripChords } from '@cifrando/core'
import { useMemo } from 'react'
import { useLyricsMode } from './use-lyrics-mode'

export function useDisplayedContent(content: string) {
  const isLyricsMode = useLyricsMode()
  return useMemo(() => (isLyricsMode ? stripChords(content) : content), [content, isLyricsMode])
}
