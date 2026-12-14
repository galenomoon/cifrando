import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { database } from './cifrando-database'
import type { LibrarySong } from './library-song'
import { saveSharedSongToLibrary } from './save-shared-song'

function buildSharedSong(overrides: Partial<LibrarySong> = {}): LibrarySong {
  return {
    id: 'da-bia',
    sourceUrl: null,
    title: 'Da Bia',
    artist: 'Bia',
    originalKey: 'E',
    content: 'E  A\nletra da bia',
    origin: 'own',
    forkOfId: null,
    visibility: 'public',
    mediaLinks: [],
    authorUsername: null,
    needsContent: 0,
    savedAt: 1,
    updatedAt: 1,
    dirty: 0,
    ...overrides,
  }
}

describe('salvar música de repertório compartilhado', () => {
  beforeEach(resetDatabase)

  it('cifra do Cifra Club vira importação da mesma página', async () => {
    const sourceUrl = 'https://www.cifraclub.com.br/bia/musica/'
    const saved = await saveSharedSongToLibrary(buildSharedSong({ origin: 'import', sourceUrl }))
    expect(saved).toMatchObject({ origin: 'import', sourceUrl, title: 'Da Bia' })
    expect(saved.id).not.toBe('da-bia')
  })

  it('composição de outra pessoa vira uma cópia privada ligada à original', async () => {
    const saved = await saveSharedSongToLibrary(buildSharedSong())
    expect(saved).toMatchObject({ origin: 'fork', forkOfId: 'da-bia', visibility: 'private', dirty: 1, content: 'E  A\nletra da bia' })
    expect(await database.songs.get(saved.id)).toEqual(saved)
  })

  it('importação sem endereço também vira cópia', async () => {
    const saved = await saveSharedSongToLibrary(buildSharedSong({ origin: 'import' }))
    expect(saved).toMatchObject({ origin: 'fork', forkOfId: 'da-bia' })
  })
})
