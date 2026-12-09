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
  if (!setlist) return <SongListItem songId={song.id} title={song.title} subtitle={song.artist} isPublic={song.isPublic} />
  return (
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <SongListItem songId={song.id} title={song.title} subtitle={song.artist} isPublic={song.isPublic} />
      </div>
      <AddToSetlistButton songTitle={song.title} onAdd={() => addSongToSetlistWithFeedback(setlist, song.id, song.title)} />
    </div>
  )
}
