import { useLiveQuery } from 'dexie-react-hooks'
import { useParams } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { SongMoreButton } from '../../components/song-more-button'
import { SongViewer } from '../../components/song-viewer/song-viewer'
import { findSongById } from '../../database/songs-repository'
import { useRecordHistory } from '../../hooks/use-record-history'
import { useRegisterTab } from '../../hooks/use-register-tab'
import { convertLibrarySongToViewerSong } from '../../utils/to-viewer-song'

export function MusicaPage() {
  const { songId = '' } = useParams()
  const song = useLiveQuery(async () => (await findSongById(songId)) ?? null, [songId])
  useRegisterTab(song === null ? null : (song?.title ?? 'Música'))
  useRecordHistory(song ? { key: song.id, kind: 'song', path: `/musica/${song.id}`, sourceUrl: song.sourceUrl, title: song.title, artist: song.artist } : null)
  if (song === undefined) return null
  if (song === null) {
    return <EmptyState title="Música não encontrada" description="Ela pode ter sido removida da biblioteca neste aparelho." />
  }
  return <SongViewer song={convertLibrarySongToViewerSong(song)} actions={<SongMoreButton songId={song.id} />} />
}
