import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'
import { database } from './cifrando-database'
import type { HistoryEntry } from './history-entry'
import { clearHistory, listHistory, recordHistoryEntry } from './history-repository'

function buildEntry(key: string, overrides: Partial<HistoryEntry> = {}): HistoryEntry {
  return { key, kind: 'song', path: `/musica/${key}`, sourceUrl: null, title: key, artist: 'Artista', openedAt: 1, ...overrides }
}

describe('histórico', () => {
  beforeEach(resetDatabase)

  it('guarda só as 300 aberturas mais recentes', async () => {
    await database.history.bulkPut(Array.from({ length: 300 }, (_, index) => buildEntry(`antiga-${index}`, { openedAt: index + 1 })))
    await recordHistoryEntry({ key: 'nova', kind: 'song', path: '/musica/nova', sourceUrl: null, title: 'Nova', artist: 'Artista' })
    expect(await database.history.count()).toBe(300)
    expect(await database.history.get('antiga-0')).toBeUndefined()
    expect((await listHistory(1)).map(entry => entry.key)).toEqual(['nova'])
  })

  it('esconde prévias do Cifra Club que já foram salvas na biblioteca', async () => {
    const saved = await seedSong('Salva')
    await database.history.bulkPut([
      buildEntry('previa-salva', { kind: 'cifra-club', sourceUrl: saved.sourceUrl, openedAt: 3 }),
      buildEntry('previa-nova', { kind: 'cifra-club', sourceUrl: 'https://www.cifraclub.com.br/artista/nova/', openedAt: 2 }),
      buildEntry(saved.id, { openedAt: 1 }),
    ])
    expect((await listHistory()).map(entry => entry.key)).toEqual(['previa-nova', saved.id])
  })

  it('limpa o histórico', async () => {
    await recordHistoryEntry({ key: 'um', kind: 'song', path: '/musica/um', sourceUrl: null, title: 'Um', artist: 'Artista' })
    await clearHistory()
    expect(await listHistory()).toEqual([])
  })
})
