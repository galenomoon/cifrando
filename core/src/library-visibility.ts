export const LIBRARY_VISIBILITY_FILTERS = ['all', 'public', 'private'] as const

export type LibraryVisibilityFilter = (typeof LIBRARY_VISIBILITY_FILTERS)[number]

export type SongVisibility = 'public' | 'private'

type SongWithVisibility = {
  isPublic: boolean
}

export function readSongVisibility(song: SongWithVisibility): SongVisibility {
  return song.isPublic ? 'public' : 'private'
}

export function isLibraryVisibilityFilter(value: unknown): value is LibraryVisibilityFilter {
  return (LIBRARY_VISIBILITY_FILTERS as readonly unknown[]).includes(value)
}

export function filterLibrarySongsByVisibility<Song extends SongWithVisibility>(songs: Song[], filter: LibraryVisibilityFilter): Song[] {
  if (filter === 'all') return songs
  return songs.filter(song => readSongVisibility(song) === filter)
}
