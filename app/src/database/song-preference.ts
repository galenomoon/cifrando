import type { ColumnMode } from '@cifrando/core'
import type { DirtyFlag } from './library-song'

export type { ColumnMode }

export type SongPreference = {
  songId: string
  transposeOffset: number
  capo: number
  fontSize: number
  columns: ColumnMode
  simplify: boolean
  scrollSpeed: number
  tempo: number
  updatedAt: number
  dirty: DirtyFlag
}
