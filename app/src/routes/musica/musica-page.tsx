import { useLiveQuery } from 'dexie-react-hooks'
import { useParams } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { SongMoreButton } from '../../components/song-more-button'
import { SongViewer } from '../../components/song-viewer/song-viewer'
import { findSongById } from '../../database/songs-repository'
import { findUnsavedComposition } from '../../database/studio-repository'
import { useRecordHistory } from '../../hooks/use-record-history'
import { useRegisterTab } from '../../hooks/use-register-tab'
import { buildSongPath } from '../../utils/build-song-path'
import { convertLibrarySongToViewerSong } from '../../utils/to-viewer-song'
import { EditModeButton } from './_components/edit-mode-button'
import { LazySongEditor } from './_components/lazy-song-editor'
import { useSongEditMode } from './_hooks/use-song-edit-mode'

export function MusicaPage() {
  const { songId = '' } = useParams()
  const song = useLiveQuery(async () => (await findSongById(songId)) ?? findUnsavedComposition(songId) ?? null, [songId])
  const { isEditing, showReading, startEditing } = useSongEditMode(song)
  const isSaved = song ? findUnsavedComposition(song.id) === undefined : false
  useRegisterTab(song === null ? null : (song?.title ?? 'Música'))
  useRecordHistory(song && isSaved ? { key: song.id, kind: 'song', path: buildSongPath(song.id), sourceUrl: song.sourceUrl, title: song.title, artist: song.artist } : null)
  if (song === undefined) return null
  if (song === null) {
    return <EmptyState title="Música não encontrada" description="Ela pode ter sido removida da biblioteca neste aparelho." />
  }
  if (isEditing) return <LazySongEditor song={song} onRead={showReading} />
  return (
    <SongViewer
      song={convertLibrarySongToViewerSong(song)}
      actions={
        <>
          <EditModeButton onEdit={startEditing} />
          <SongMoreButton songId={song.id} />
        </>
      }
    />
  )
}
