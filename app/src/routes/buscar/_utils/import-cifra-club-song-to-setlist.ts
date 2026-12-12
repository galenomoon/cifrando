import type { Setlist } from '../../../database/setlist'
import { saveImportedSong } from '../../../database/songs-repository'
import { importCifraClubSong } from '../../../services/cifra-club-api'
import { showToast } from '../../../stores/toast-store'
import { addSongToSetlistWithFeedback } from '../../../utils/add-song-with-feedback'
import { OfflineError } from '../../../services/offline-error'

const OFFLINE_MESSAGE = 'Sem conexão: não deu para trazer do Cifra Club'
const UNAVAILABLE_MESSAGE = 'O Cifra Club não respondeu. Tente de novo.'

export async function importCifraClubSongToSetlist(setlist: Setlist, sourceUrl: string) {
  try {
    const importedSong = await importCifraClubSong(sourceUrl)
    const song = await saveImportedSong({ sourceUrl, title: importedSong.title, artist: importedSong.artist, originalKey: importedSong.key, content: importedSong.content })
    await addSongToSetlistWithFeedback(setlist, song.id, song.title)
  } catch (error) {
    showToast(error instanceof OfflineError ? OFFLINE_MESSAGE : UNAVAILABLE_MESSAGE)
  }
}
