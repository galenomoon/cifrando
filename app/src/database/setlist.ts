import type { SetlistItemKind } from '@cifrando/core'

export type Setlist = {
  id: string
  name: string
  eventDate: string | null
  notes: string
  createdAt: number
  updatedAt: number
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
}
