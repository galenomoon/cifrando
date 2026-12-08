import type { EntityTable } from 'dexie'
import { database } from '../database/cifrando-database'
import type { LibrarySong } from '../database/library-song'
import { importCifraClubSong } from '../services/cifra-club-api'

async function hydrateTable(table: EntityTable<LibrarySong, 'id'>) {
  const songsWithoutContent = await table.where('needsContent').equals(1).toArray()
  for (const song of songsWithoutContent) {
    if (!song.sourceUrl) continue
    const importedSong = await importCifraClubSong(song.sourceUrl).catch(() => null)
    if (!importedSong) continue
    await table.update(song.id, { content: importedSong.content, needsContent: 0 })
  }
}

export async function hydrateImportedSongs() {
  await hydrateTable(database.songs)
  await hydrateTable(database.sharedSongs)
}
