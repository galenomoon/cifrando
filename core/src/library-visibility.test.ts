import { describe, expect, it } from 'vitest'
import { canManageSongSharing, canOpenSharedSong, filterLibrarySongsByVisibility, isLibraryVisibilityFilter, isListedSong, isSongCollaboratorRole, isSongVisibility, resolveSongVisibility } from './library-visibility'

const SONGS = [
  { id: 'publicada', visibility: 'public' as const },
  { id: 'por-link', visibility: 'unlisted' as const },
  { id: 'rascunho', visibility: 'private' as const },
]

describe('visibilidade das músicas', () => {
  it('aparelho antigo manda só pública ou não; versão nova manda a visibilidade', () => {
    expect(resolveSongVisibility({ origin: 'own', isPublic: true })).toBe('public')
    expect(resolveSongVisibility({ origin: 'own', isPublic: false })).toBe('private')
    expect(resolveSongVisibility({ origin: 'own', isPublic: false, visibility: 'unlisted' })).toBe('unlisted')
  })

  it('cifra do Cifra Club e versões dela ficam sempre privadas', () => {
    expect(resolveSongVisibility({ origin: 'fork', isPublic: true, visibility: 'public' })).toBe('private')
    expect(resolveSongVisibility({ origin: 'import', isPublic: true })).toBe('private')
  })

  it('pública e não listada abrem para qualquer um; privada só para o autor e convidados', () => {
    expect(canOpenSharedSong({ visibility: 'public', isAuthor: false, isInvited: false })).toBe(true)
    expect(canOpenSharedSong({ visibility: 'unlisted', isAuthor: false, isInvited: false })).toBe(true)
    expect(canOpenSharedSong({ visibility: 'private', isAuthor: false, isInvited: false })).toBe(false)
    expect(canOpenSharedSong({ visibility: 'private', isAuthor: true, isInvited: false })).toBe(true)
    expect(canOpenSharedSong({ visibility: 'private', isAuthor: false, isInvited: true })).toBe(true)
  })

  it('só quem escreveu uma composição própria compartilha; coautor não', () => {
    expect(canManageSongSharing({ origin: 'own', authorUsername: null })).toBe(true)
    expect(canManageSongSharing({ origin: 'own' })).toBe(true)
    expect(canManageSongSharing({ origin: 'own', authorUsername: 'ana' })).toBe(false)
    expect(canManageSongSharing({ origin: 'fork', authorUsername: null })).toBe(false)
  })

  it('só a pública aparece na busca e no perfil', () => {
    expect(isListedSong('public')).toBe(true)
    expect(isListedSong('unlisted')).toBe(false)
    expect(isListedSong('private')).toBe(false)
  })

  it('reconhece só as visibilidades e os níveis de convidado conhecidos', () => {
    expect(isSongVisibility('unlisted')).toBe(true)
    expect(isSongVisibility('secreta')).toBe(false)
    expect(isSongCollaboratorRole('editor')).toBe(true)
    expect(isSongCollaboratorRole('dono')).toBe(false)
  })
})

describe('filtro da biblioteca', () => {
  it('filtra por pública, não listada, privada ou todas', () => {
    expect(filterLibrarySongsByVisibility(SONGS, 'all')).toBe(SONGS)
    expect(filterLibrarySongsByVisibility(SONGS, 'public').map(song => song.id)).toEqual(['publicada'])
    expect(filterLibrarySongsByVisibility(SONGS, 'unlisted').map(song => song.id)).toEqual(['por-link'])
    expect(filterLibrarySongsByVisibility(SONGS, 'private').map(song => song.id)).toEqual(['rascunho'])
  })

  it('reconhece só os filtros conhecidos', () => {
    expect(isLibraryVisibilityFilter('unlisted')).toBe(true)
    expect(isLibraryVisibilityFilter('publicas')).toBe(false)
  })
})
