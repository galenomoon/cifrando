import type { SetlistItemKind, SetlistRole, SyncSetlistMember } from '@cifrando/core'
import type { DirtyFlag } from './library-song'

export type Setlist = {
  id: string
  name: string
  eventDate: string | null
  notes: string
  createdAt: number
  updatedAt: number
  role: SetlistRole
  members: SyncSetlistMember[]
  dirty: DirtyFlag
}

export type SetlistItem = {
  id: string
  setlistId: string
  position: string
  kind: SetlistItemKind
  songId: string | null
  label: string
  note: string
  transposeOverride: number | null
  addedById: string | null
  updatedAt: number
  dirty: DirtyFlag
}
