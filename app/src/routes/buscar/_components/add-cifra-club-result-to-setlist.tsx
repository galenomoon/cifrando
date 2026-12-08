import { buildCifraClubUrl } from '@cifrando/core'
import { useState } from 'react'
import type { Setlist } from '../../../database/setlist'
import { saveImportedSong } from '../../../database/songs-repository'
import { importCifraClubSong } from '../../../services/cifra-club-api'
import type { CifraClubSearchResult } from '../../../services/cifra-club-api'
import { showToast } from '../../../stores/toast-store'
import { addSongToSetlistWithFeedback } from '../../../utils/add-song-with-feedback'
import { describeRequestFailure } from '../../../utils/describe-request-failure'
import { AddToSetlistButton } from './add-to-setlist-button'

type AddCifraClubResultToSetlistProps = {
  result: CifraClubSearchResult
  setlist: Setlist
}

export function AddCifraClubResultToSetlist({ result, setlist }: AddCifraClubResultToSetlistProps) {
  const [isBusy, setIsBusy] = useState(false)

  async function saveAndAdd() {
    setIsBusy(true)
    const sourceUrl = buildCifraClubUrl(result.artistSlug, result.songSlug)
    try {
      const importedSong = await importCifraClubSong(sourceUrl)
      const song = await saveImportedSong({ sourceUrl, title: importedSong.title, artist: importedSong.artist, originalKey: importedSong.key, content: importedSong.content })
      await addSongToSetlistWithFeedback(setlist, song.id, song.title)
    } catch (error) {
      if (describeRequestFailure(error) === 'offline') showToast('Sem conexão: não deu para trazer do Cifra Club')
      if (describeRequestFailure(error) === 'error') showToast('O Cifra Club não respondeu. Tente de novo.')
    }
    setIsBusy(false)
  }

  return <AddToSetlistButton songTitle={result.title} isBusy={isBusy} onAdd={saveAndAdd} />
}
