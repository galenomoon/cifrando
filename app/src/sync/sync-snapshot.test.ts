import { describe, expect, it } from 'vitest'
import { buildDeletionKey, buildSyncSnapshot } from './sync-snapshot'

describe('foto do que foi enviado', () => {
  it('guarda a versão enviada de cada registro', () => {
    const snapshot = buildSyncSnapshot({
      songs: [{ id: 'musica', updatedAt: 1 }],
      preferences: [{ songId: 'musica', updatedAt: 2 }],
      songNotes: [{ songId: 'musica', updatedAt: 3 }],
      setlists: [{ id: 'show', updatedAt: 4 }],
      setlistItems: [{ id: 'item', updatedAt: 5 }],
      setlistSongs: [],
      deletions: [{ entity: 'song', id: 'velha', deletedAt: 6 }],
    } as never)
    expect(snapshot).toEqual({
      songs: new Map([['musica', 1]]),
      preferences: new Map([['musica', 2]]),
      songNotes: new Map([['musica', 3]]),
      setlists: new Map([['show', 4]]),
      setlistItems: new Map([['item', 5]]),
      deletions: new Map([[buildDeletionKey('song', 'velha'), 6]]),
    })
  })
})
