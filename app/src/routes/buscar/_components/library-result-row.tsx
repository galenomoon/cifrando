import { SongListItem } from '../../../components/song-list-item'
import { SongThumb } from '../../../components/song-thumb'
import type { LibrarySong } from '../../../database/library-song'
import type { Setlist } from '../../../database/setlist'
import { addSongToSetlistWithFeedback } from '../../../utils/add-song-with-feedback'
import { SetlistCandidateRow } from './setlist-candidate-row'

type LibraryResultRowProps = {
  song: LibrarySong
  setlist: Setlist | null
}

export function LibraryResultRow({ song, setlist }: LibraryResultRowProps) {
  if (!setlist) return <SongListItem songId={song.id} title={song.title} subtitle={song.artist} visibility={song.visibility} />
  return <SetlistCandidateRow title={song.title} subtitle={song.artist} thumb={<SongThumb title={song.title} />} onAdd={() => addSongToSetlistWithFeedback(setlist, song.id, song.title)} />
}
