import { useLiveQuery } from 'dexie-react-hooks'
import { useParams } from 'react-router'
import { useRecordHistory } from '../../hooks/use-record-history'
import { useRegisterTab } from '../../hooks/use-register-tab'
import { EmptyState } from '../../components/empty-state'
import { SongViewer } from '../../components/song-viewer/song-viewer'
import { findSongById } from '../../database/songs-repository'
import { convertLibrarySongToViewerSong } from '../../utils/to-viewer-song'
import { AddToSetlistAction } from './_components/add-to-setlist-action'
import { EditSongAction } from './_components/edit-song-action'
import { RemoveSongButton } from './_components/remove-song-button'

export function MusicaPage() {
  const { songId = '' } = useParams()
  const song = useLiveQuery(async () => (await findSongById(songId)) ?? null, [songId])
  useRegisterTab(song?.title ?? null)
  useRecordHistory(song ? { key: song.id, kind: 'song', path: `/musica/${song.id}`, sourceUrl: song.sourceUrl, title: song.title, artist: song.artist } : null)
  if (song === undefined) return null
  if (song === null) {
    return <EmptyState title="Música não encontrada" description="Ela pode ter sido removida da biblioteca neste aparelho." />
  }
  return (
    <SongViewer
      song={convertLibrarySongToViewerSong(song)}
      actions={
        <>
          <EditSongAction song={song} />
          <AddToSetlistAction songId={song.id} songTitle={song.title} />
          <RemoveSongButton songId={song.id} />
        </>
      }
    />
  )
}
