import type { SongOrigin, SongVisibility } from '@cifrando/core'

export type DirtyFlag = 0 | 1

export type LibrarySong = {
  id: string
  sourceUrl: string | null
  title: string
  artist: string
  originalKey: string
  content: string
  origin: SongOrigin
  forkOfId: string | null
  visibility: SongVisibility
  mediaLinks: string[]
  authorUsername: string | null
  needsContent: DirtyFlag
  savedAt: number
  updatedAt: number
  dirty: DirtyFlag
}
