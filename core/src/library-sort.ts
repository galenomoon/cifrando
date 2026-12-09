export const LIBRARY_SORT_MODES = ['title', 'updated'] as const

export type LibrarySortMode = (typeof LIBRARY_SORT_MODES)[number]

export const DEFAULT_LIBRARY_SORT_MODE: LibrarySortMode = 'title'

type SortableSong = {
  title: string
  artist: string
  updatedAt: number
}

const titleCollator = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true })

function compareByTitle(first: SortableSong, second: SortableSong) {
  return titleCollator.compare(first.title, second.title) || titleCollator.compare(first.artist, second.artist)
}

function compareByRecentUpdate(first: SortableSong, second: SortableSong) {
  return second.updatedAt - first.updatedAt || compareByTitle(first, second)
}

export function isLibrarySortMode(value: unknown): value is LibrarySortMode {
  return (LIBRARY_SORT_MODES as readonly unknown[]).includes(value)
}

export function sortLibrarySongs<Song extends SortableSong>(songs: Song[], mode: LibrarySortMode): Song[] {
  return [...songs].sort(mode === 'updated' ? compareByRecentUpdate : compareByTitle)
}
