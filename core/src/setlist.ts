export type SetlistItemKind = 'song' | 'break'

type SetlistEntry = {
  id: string
  kind: SetlistItemKind
}

export type SongNeighbors<Item> = {
  previous: Item | null
  next: Item | null
  number: number
  total: number
}

export type Upcoming<Item> =
  | { kind: 'end' }
  | { kind: 'song'; item: Item }
  | { kind: 'break'; item: Item; after: Item | null }

export function resolveShowTransposeOffset(transposeOverride: number | null, songTransposeOffset: number): number {
  return transposeOverride ?? songTransposeOffset
}

function filterSongItems<Item extends SetlistEntry>(items: Item[]): Item[] {
  return items.filter(item => item.kind === 'song')
}

export function numberSetlistSongs<Item extends SetlistEntry>(items: Item[]): Map<string, number> {
  return new Map(filterSongItems(items).map((item, index) => [item.id, index + 1]))
}

export function findNeighborSongItems<Item extends SetlistEntry>(items: Item[], itemId: string): SongNeighbors<Item> {
  const songItems = filterSongItems(items)
  const index = songItems.findIndex(item => item.id === itemId)
  if (index === -1) return { previous: null, next: null, number: 0, total: songItems.length }
  return {
    previous: songItems[index - 1] ?? null,
    next: songItems[index + 1] ?? null,
    number: index + 1,
    total: songItems.length,
  }
}

export function describeUpcoming<Item extends SetlistEntry>(items: Item[], currentIndex: number): Upcoming<Item> {
  const nextItem = items[currentIndex + 1]
  if (!nextItem) return { kind: 'end' }
  if (nextItem.kind === 'song') return { kind: 'song', item: nextItem }
  return { kind: 'break', item: nextItem, after: items[currentIndex + 2] ?? null }
}
