import { database } from '../database/cifrando-database'
import { importCifraClubSong } from '../services/cifra-club-api'

export async function hydrateImportedSongs() {
  const songsWithoutContent = await database.songs.where('needsContent').equals(1).toArray()
  for (const song of songsWithoutContent) {
    if (!song.sourceUrl) continue
    const importedSong = await importCifraClubSong(song.sourceUrl).catch(() => null)
    if (!importedSong) continue
    await database.songs.update(song.id, { content: importedSong.content, needsContent: 0 })
  }
}
