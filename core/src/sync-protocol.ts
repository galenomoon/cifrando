import type { BeatsPerBar } from './tempo'
import type { SongVisibility } from './library-visibility'
export type SongOrigin = 'import' | 'own' | 'fork'
export type ColumnMode = 'one' | 'two' | 'auto'
export type SyncEntity = 'song' | 'preference' | 'setlist' | 'setlistItem'
export type SetlistRole = 'owner' | 'editor' | 'viewer'

export type SyncSetlistMember = {
  userId: string
  username: string
  artistName: string
  role: SetlistRole
}

export type SyncSong = {
  id: string
  origin: SongOrigin
  sourceUrl: string | null
  title: string
  artist: string
  originalKey: string
  content: string | null
  forkOfId: string | null
  isPublic: boolean
  visibility: SongVisibility
  mediaLinks: string[]
  authorUsername?: string | null
  savedAt: number
  updatedAt: number
}

export type SyncPreference = {
  songId: string
  transposeOffset: number
  capo: number
  fontSize: number
  columns: ColumnMode
  simplify: boolean
  scrollSpeed: number
  tempo: number
  beatsPerBar: BeatsPerBar
  updatedAt: number
}

export type SyncSongNote = {
  songId: string
  content: string
  updatedAt: number
}

export type SyncSetlist = {
  id: string
  name: string
  eventDate: string | null
  notes: string
  createdAt: number
  updatedAt: number
  role: SetlistRole
  members: SyncSetlistMember[]
}

export type SyncSetlistItem = {
  id: string
  setlistId: string
  position: string
  kind: 'song' | 'break'
  songId: string | null
  label: string
  note: string
  transposeOverride: number | null
  addedById: string | null
  updatedAt: number
}

export type SyncDeletion = {
  entity: SyncEntity
  id: string
  deletedAt: number
}

export type SyncChanges = {
  songs: SyncSong[]
  preferences: SyncPreference[]
  songNotes: SyncSongNote[]
  setlists: SyncSetlist[]
  setlistItems: SyncSetlistItem[]
  setlistSongs: SyncSong[]
  deletions: SyncDeletion[]
}

export type SyncRequest = {
  cursor: number | null
  changes: SyncChanges
}

export type SyncAccount = {
  username: string
  artistName: string
  avatarUrl: string | null
}

export type SyncResponse = {
  cursor: number
  changes: SyncChanges
  account?: SyncAccount
}

export function createEmptySyncChanges(): SyncChanges {
  return { songs: [], preferences: [], songNotes: [], setlists: [], setlistItems: [], setlistSongs: [], deletions: [] }
}

export function countSyncChanges(changes: SyncChanges): number {
  return (
    changes.songs.length +
    changes.preferences.length +
    changes.songNotes.length +
    changes.setlists.length +
    changes.setlistItems.length +
    changes.setlistSongs.length +
    changes.deletions.length
  )
}

export function isIncomingNewer(incomingUpdatedAt: number, currentUpdatedAt: number | null | undefined): boolean {
  if (currentUpdatedAt === null || currentUpdatedAt === undefined) return true
  return incomingUpdatedAt >= currentUpdatedAt
}

export function stripImportedContent<Song extends Pick<SyncSong, 'origin' | 'content'>>(song: Song): Song {
  if (song.origin !== 'import') return song
  return { ...song, content: null }
}

export function canPublishSong(origin: SongOrigin): boolean {
  return origin === 'own'
}

export function canEditSetlist(role: SetlistRole): boolean {
  return role !== 'viewer'
}

export function canManageSetlistMembers(role: SetlistRole): boolean {
  return role === 'owner'
}
