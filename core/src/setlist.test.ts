import { describe, expect, it } from 'vitest'
import { describeUpcoming, findNeighborSongItems, numberSetlistSongs, resolveShowTransposeOffset } from './setlist'

const ITEMS = [
  { id: 'a', kind: 'song' as const },
  { id: 'b', kind: 'song' as const },
  { id: 'set2', kind: 'break' as const },
  { id: 'c', kind: 'song' as const },
  { id: 'bis', kind: 'break' as const },
]

describe('resolveShowTransposeOffset', () => {
  it('usa o tom do show quando definido', () => {
    expect(resolveShowTransposeOffset(-2, 3)).toBe(-2)
  })

  it('usa o tom da música quando o show não define', () => {
    expect(resolveShowTransposeOffset(null, 3)).toBe(3)
  })
})

describe('numberSetlistSongs', () => {
  it('numera só as músicas', () => {
    expect(numberSetlistSongs(ITEMS)).toEqual(new Map([['a', 1], ['b', 2], ['c', 3]]))
  })
})

describe('findNeighborSongItems', () => {
  it('acha anterior e próxima pulando divisórias', () => {
    expect(findNeighborSongItems(ITEMS, 'b')).toEqual({ previous: ITEMS[0], next: ITEMS[3], number: 2, total: 3 })
  })

  it('no começo e no fim não há vizinho', () => {
    expect(findNeighborSongItems(ITEMS, 'a')).toMatchObject({ previous: null, number: 1 })
    expect(findNeighborSongItems(ITEMS, 'c')).toMatchObject({ next: null, number: 3 })
  })

  it('item que não é música não tem número', () => {
    expect(findNeighborSongItems(ITEMS, 'x')).toEqual({ previous: null, next: null, number: 0, total: 3 })
  })
})

describe('describeUpcoming', () => {
  it('próxima música', () => {
    expect(describeUpcoming(ITEMS, 0)).toEqual({ kind: 'song', item: ITEMS[1] })
  })

  it('divisória seguida de música', () => {
    expect(describeUpcoming(ITEMS, 1)).toEqual({ kind: 'break', item: ITEMS[2], after: ITEMS[3] })
  })

  it('divisória no fim', () => {
    expect(describeUpcoming(ITEMS, 3)).toEqual({ kind: 'break', item: ITEMS[4], after: null })
  })

  it('fim do repertório', () => {
    expect(describeUpcoming(ITEMS, 4)).toEqual({ kind: 'end' })
  })
})
