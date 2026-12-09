import { describe, expect, it } from 'vitest'
import { filterLibrarySongsByVisibility, isLibraryVisibilityFilter, readSongVisibility } from './library-visibility'

const SONGS = [
  { id: 'publicada', isPublic: true },
  { id: 'rascunho', isPublic: false },
  { id: 'do-cifra-club', isPublic: false },
]

describe('visibilidade da biblioteca', () => {
  it('pública é só o que foi publicado; o resto é privado', () => {
    expect(readSongVisibility({ isPublic: true })).toBe('public')
    expect(readSongVisibility({ isPublic: false })).toBe('private')
  })

  it('filtra por pública, privada ou todas', () => {
    expect(filterLibrarySongsByVisibility(SONGS, 'all')).toBe(SONGS)
    expect(filterLibrarySongsByVisibility(SONGS, 'public').map(song => song.id)).toEqual(['publicada'])
    expect(filterLibrarySongsByVisibility(SONGS, 'private').map(song => song.id)).toEqual(['rascunho', 'do-cifra-club'])
  })

  it('reconhece só os filtros conhecidos', () => {
    expect(isLibraryVisibilityFilter('private')).toBe(true)
    expect(isLibraryVisibilityFilter('publicas')).toBe(false)
  })
})
