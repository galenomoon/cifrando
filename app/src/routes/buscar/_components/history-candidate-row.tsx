import { SongThumb } from '../../../components/song-thumb'
import type { HistoryEntry } from '../../../database/history-entry'
import type { Setlist } from '../../../database/setlist'
import { addSongToSetlistWithFeedback } from '../../../utils/add-song-with-feedback'
import { importCifraClubSongToSetlist } from '../_utils/import-cifra-club-song-to-setlist'
import { SetlistCandidateRow } from './setlist-candidate-row'

type HistoryCandidateRowProps = {
  entry: HistoryEntry
  setlist: Setlist
}

function addHistoryEntryToSetlist(entry: HistoryEntry, setlist: Setlist) {
  if (entry.kind === 'cifra-club' && entry.sourceUrl) return importCifraClubSongToSetlist(setlist, entry.sourceUrl)
  return addSongToSetlistWithFeedback(setlist, entry.key, entry.title)
}

export function HistoryCandidateRow({ entry, setlist }: HistoryCandidateRowProps) {
  return <SetlistCandidateRow title={entry.title} subtitle={entry.artist} thumb={<SongThumb title={entry.title} />} onAdd={() => addHistoryEntryToSetlist(entry, setlist)} />
}
