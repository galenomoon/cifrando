import { describe, expect, it } from 'vitest'
import { canEditSetlist, canManageSetlistMembers, canPublishSong, countSyncChanges, createEmptySyncChanges, isIncomingNewer, stripImportedContent } from './sync-protocol'
import type { SyncSong } from './sync-protocol'

const IMPORTED_SONG: SyncSong = {
  id: 'song-1',
  origin: 'import',
  sourceUrl: 'https://www.cifraclub.com.br/toquinho/aquarela/',
  title: 'Aquarela',
  artist: 'Toquinho',
  originalKey: 'G',
  content: 'G  D',
  visibility: 'private',
  mediaLinks: [],
  forkOfId: null,
  isPublic: false,
  savedAt: 1,
  updatedAt: 1,
}

describe('isIncomingNewer', () => {
  it('aceita quando não há versão local', () => {
    expect(isIncomingNewer(10, null)).toBe(true)
    expect(isIncomingNewer(10, undefined)).toBe(true)
  })

  it('a escrita mais recente vence, empate aplica', () => {
    expect(isIncomingNewer(20, 10)).toBe(true)
    expect(isIncomingNewer(10, 10)).toBe(true)
    expect(isIncomingNewer(5, 10)).toBe(false)
  })
})

describe('stripImportedContent', () => {
  it('tira o texto de música do Cifra Club', () => {
    expect(stripImportedContent(IMPORTED_SONG).content).toBeNull()
  })

  it('mantém o texto de música própria', () => {
    const ownSong = { ...IMPORTED_SONG, origin: 'own' as const, sourceUrl: null }
    expect(stripImportedContent(ownSong)).toBe(ownSong)
  })
})

describe('countSyncChanges', () => {
  it('conta tudo que vai ou volta', () => {
    const changes = createEmptySyncChanges()
    changes.songs.push(IMPORTED_SONG)
    changes.deletions.push({ entity: 'setlist', id: 'x', deletedAt: 1 })
    expect(countSyncChanges(changes)).toBe(2)
  })
})

describe('canPublishSong', () => {
  it('só composição própria pode ser pública', () => {
    expect(canPublishSong('own')).toBe(true)
    expect(canPublishSong('fork')).toBe(false)
    expect(canPublishSong('import')).toBe(false)
  })
})

describe('permissões do repertório', () => {
  it('dono e quem edita alteram, quem só lê não', () => {
    expect(canEditSetlist('owner')).toBe(true)
    expect(canEditSetlist('editor')).toBe(true)
    expect(canEditSetlist('viewer')).toBe(false)
  })

  it('só o dono gerencia pessoas', () => {
    expect(canManageSetlistMembers('owner')).toBe(true)
    expect(canManageSetlistMembers('editor')).toBe(false)
  })
})
