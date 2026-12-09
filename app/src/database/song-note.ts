import type { DirtyFlag } from './library-song'

export type SongNote = {
  songId: string
  content: string
  updatedAt: number
  dirty: DirtyFlag
}
