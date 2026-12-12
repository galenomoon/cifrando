import type { Setlist } from '../../../database/setlist'
import { saveImportedSong } from '../../../database/songs-repository'
import { importCifraClubSong } from '../../../services/cifra-club-api'
import { showToast } from '../../../stores/toast-store'
import { addSongToSetlistWithFeedback } from '../../../utils/add-song-with-feedback'
import { describeRequestFailure } from '../../../utils/describe-request-failure'

const IMPORT_FAILURE_MESSAGES = {
  offline: 'Sem conexão: não deu para trazer do Cifra Club',
  error: 'O Cifra Club não respondeu. Tente de novo.',
}

export async function importCifraClubSongToSetlist(setlist: Setlist, sourceUrl: string) {
  try {
    const importedSong = await importCifraClubSong(sourceUrl)
    const song = await saveImportedSong({ sourceUrl, title: importedSong.title, artist: importedSong.artist, originalKey: importedSong.key, content: importedSong.content })
    await addSongToSetlistWithFeedback(setlist, song.id, song.title)
  } catch (error) {
    const failure = describeRequestFailure(error)
    if (failure) showToast(IMPORT_FAILURE_MESSAGES[failure])
  }
}
