import { canPublishSong } from './sync-protocol'
import type { SongOrigin } from './sync-protocol'

export const SONG_VISIBILITIES = ['private', 'unlisted', 'public'] as const

export type SongVisibility = (typeof SONG_VISIBILITIES)[number]

export const LIBRARY_VISIBILITY_FILTERS = ['all', 'public', 'unlisted', 'private'] as const

export type LibraryVisibilityFilter = (typeof LIBRARY_VISIBILITY_FILTERS)[number]

type SongWithVisibility = {
  visibility: SongVisibility
}

type IncomingSongVisibility = {
  origin: SongOrigin
  visibility?: SongVisibility
  isPublic: boolean
}

type SharedSongAccess = {
  visibility: SongVisibility
  isAuthor: boolean
  isInvited: boolean
}

export function isSongVisibility(value: unknown): value is SongVisibility {
  return (SONG_VISIBILITIES as readonly unknown[]).includes(value)
}

export function resolveSongVisibility({ origin, visibility, isPublic }: IncomingSongVisibility): SongVisibility {
  if (!canPublishSong(origin)) return 'private'
  return visibility ?? (isPublic ? 'public' : 'private')
}

export function canOpenSharedSong({ visibility, isAuthor, isInvited }: SharedSongAccess): boolean {
  if (visibility !== 'private') return true
  return isAuthor || isInvited
}

export function isListedSong(visibility: SongVisibility): boolean {
  return visibility === 'public'
}

export function isLibraryVisibilityFilter(value: unknown): value is LibraryVisibilityFilter {
  return (LIBRARY_VISIBILITY_FILTERS as readonly unknown[]).includes(value)
}

export function filterLibrarySongsByVisibility<Song extends SongWithVisibility>(songs: Song[], filter: LibraryVisibilityFilter): Song[] {
  if (filter === 'all') return songs
  return songs.filter(song => song.visibility === filter)
}

export const SONG_COLLABORATOR_ROLES = ['viewer', 'editor'] as const

export type SongCollaboratorRole = (typeof SONG_COLLABORATOR_ROLES)[number]

export function isSongCollaboratorRole(value: unknown): value is SongCollaboratorRole {
  return (SONG_COLLABORATOR_ROLES as readonly unknown[]).includes(value)
}

export function canManageSongSharing(song: { origin: SongOrigin; authorUsername?: string | null }): boolean {
  return canPublishSong(song.origin) && !song.authorUsername
}
