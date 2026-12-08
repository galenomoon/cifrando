import { SongListItem } from '../../../components/song-list-item'
import type { LibrarySong } from '../../../database/library-song'
import type { Setlist } from '../../../database/setlist'
import { addSongToSetlistWithFeedback } from '../../../utils/add-song-with-feedback'
import { AddToSetlistButton } from './add-to-setlist-button'

type LibraryResultRowProps = {
  song: LibrarySong
  setlist: Setlist | null
}

export function LibraryResultRow({ song, setlist }: LibraryResultRowProps) {
  if (!setlist) return <SongListItem to={`/musica/${song.id}`} title={song.title} subtitle={song.artist} />
  return (
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <SongListItem to={`/musica/${song.id}`} title={song.title} subtitle={song.artist} />
      </div>
      <AddToSetlistButton songTitle={song.title} onAdd={() => addSongToSetlistWithFeedback(setlist, song.id, song.title)} />
    </div>
  )
}
