import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../database/cifrando-database'
import type { LibrarySong } from '../database/library-song'
import { resetDatabase } from '../test/reset-database'
import { hydrateImportedSongs } from './hydrate-imported-songs'

function buildSongWithoutContent(id: string, sourceUrl: string | null): LibrarySong {
  return { id, sourceUrl, title: id, artist: 'A', originalKey: 'C', content: '', origin: 'import', forkOfId: null, visibility: 'private', mediaLinks: [], authorUsername: null, needsContent: 1, savedAt: 1, updatedAt: 1, dirty: 0 }
}

describe('buscar o texto das cifras importadas', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('preenche o que o Cifra Club devolve e deixa pendente o que falhou ou não tem endereço', async () => {
    await database.songs.bulkPut([buildSongWithoutContent('ok', 'https://cifra/ok'), buildSongWithoutContent('falhou', 'https://cifra/falhou'), buildSongWithoutContent('sem-endereco', null)])
    await database.sharedSongs.put(buildSongWithoutContent('compartilhada', 'https://cifra/ok'))
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url.includes(encodeURIComponent('https://cifra/falhou'))) return { ok: false, status: 502, json: async () => ({}) }
        return { ok: true, status: 200, json: async () => ({ title: 'x', artist: 'x', key: 'C', content: 'C  G\nbuscada' }) }
      }),
    )
    await hydrateImportedSongs()
    expect(await database.songs.get('ok')).toMatchObject({ content: 'C  G\nbuscada', needsContent: 0 })
    expect(await database.sharedSongs.get('compartilhada')).toMatchObject({ content: 'C  G\nbuscada', needsContent: 0 })
    expect(await database.songs.get('falhou')).toMatchObject({ needsContent: 1 })
    expect(await database.songs.get('sem-endereco')).toMatchObject({ needsContent: 1 })
  })
})
