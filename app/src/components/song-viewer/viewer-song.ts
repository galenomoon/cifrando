import type { SongOrigin } from '@cifrando/core'

export type ViewerSong = {
  origin: SongOrigin
  preferenceKey: string
  title: string
  artist: string
  originalKey: string
  content: string
  sourceUrl: string | null
  isSaved: boolean
  setlistItemId: string | null
  mediaLinks: string[]
}
