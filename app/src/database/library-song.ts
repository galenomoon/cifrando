import type { SongOrigin } from '@cifrando/core'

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
  isPublic: boolean
  mediaLinks: string[]
  needsContent: DirtyFlag
  savedAt: number
  updatedAt: number
  dirty: DirtyFlag
}
