import { describe, expect, it } from 'vitest'
import { isLibrarySortMode, sortLibrarySongs } from './library-sort'

const SONGS = [
  { title: 'Zé do Caroço', artist: 'Leci Brandão', updatedAt: 300 },
  { title: 'água de beber', artist: 'Tom Jobim', updatedAt: 100 },
  { title: 'Aquarela', artist: 'Toquinho', updatedAt: 500 },
  { title: 'Faixa 10', artist: 'Ana', updatedAt: 200 },
  { title: 'Faixa 2', artist: 'Ana', updatedAt: 200 },
  { title: 'Aquarela', artist: 'Antônio', updatedAt: 400 },
]

function readTitlesAndArtists(songs: typeof SONGS) {
  return songs.map(song => `${song.title} · ${song.artist}`)
}

describe('sortLibrarySongs', () => {
  it('ordena de A a Z em português, sem diferenciar acento, caixa e com números em ordem natural', () => {
    expect(readTitlesAndArtists(sortLibrarySongs(SONGS, 'title'))).toEqual([
      'água de beber · Tom Jobim',
      'Aquarela · Antônio',
      'Aquarela · Toquinho',
      'Faixa 2 · Ana',
      'Faixa 10 · Ana',
      'Zé do Caroço · Leci Brandão',
    ])
  })

  it('ordena pela modificação mais recente e desempata pelo título', () => {
    expect(readTitlesAndArtists(sortLibrarySongs(SONGS, 'updated'))).toEqual([
      'Aquarela · Toquinho',
      'Aquarela · Antônio',
      'Zé do Caroço · Leci Brandão',
      'Faixa 2 · Ana',
      'Faixa 10 · Ana',
      'água de beber · Tom Jobim',
    ])
  })

  it('não altera a lista original', () => {
    const songs = [...SONGS]
    sortLibrarySongs(songs, 'title')
    expect(songs).toEqual(SONGS)
  })

  it('reconhece só os modos conhecidos', () => {
    expect(isLibrarySortMode('updated')).toBe(true)
    expect(isLibrarySortMode('artist')).toBe(false)
    expect(isLibrarySortMode(undefined)).toBe(false)
  })
})
