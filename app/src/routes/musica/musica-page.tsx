import { useLiveQuery } from 'dexie-react-hooks'
import { useParams } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { SongViewer } from '../../components/song-viewer/song-viewer'
import { findSongById } from '../../database/songs-repository'
import { useSongPreference } from '../../hooks/use-song-preference'
import { convertLibrarySongToViewerSong } from '../../utils/to-viewer-song'
import { RemoveSongButton } from './_components/remove-song-button'

export function MusicaPage() {
  const { songId = '' } = useParams()
  const song = useLiveQuery(async () => (await findSongById(songId)) ?? null, [songId])
  const { preference, changePreference } = useSongPreference(songId)
  if (song === undefined || !preference) return null
  if (song === null) {
    return <EmptyState title="Música não encontrada" description="Ela pode ter sido removida da biblioteca neste aparelho." />
  }
  return (
    <SongViewer
      song={convertLibrarySongToViewerSong(song)}
      preference={preference}
      onPreferenceChange={changePreference}
      actions={<RemoveSongButton songId={song.id} />}
    />
  )
}
