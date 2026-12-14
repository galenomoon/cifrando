import { buildCifraClubUrl } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { Navigate, useLocation, useParams } from 'react-router'
import { useRecordHistory } from '../../hooks/use-record-history'
import { useRegisterTab } from '../../hooks/use-register-tab'
import { EmptyState } from '../../components/empty-state'
import { SongViewer } from '../../components/song-viewer/song-viewer'
import { findSongBySourceUrl } from '../../database/songs-repository'
import { useCifraClubPreview } from '../../hooks/use-cifra-club-preview'
import { convertPreviewSongToViewerSong } from '../../utils/to-viewer-song'
import { SavePreviewButton } from './_components/save-preview-button'
import { SongLoading } from './_components/song-loading'

export function CifraClubPage() {
  const { artistSlug = '', songSlug = '' } = useParams()
  const sourceUrl = buildCifraClubUrl(artistSlug, songSlug)
  const savedSong = useLiveQuery(async () => (await findSongBySourceUrl(sourceUrl)) ?? null, [sourceUrl])
  const preview = useCifraClubPreview(sourceUrl, savedSong === null)
  const { pathname } = useLocation()
  useRegisterTab(preview.status === 'ready' ? preview.song.title : 'Cifra Club')
  useRecordHistory(preview.status === 'ready' ? { key: `cifra-club:${sourceUrl}`, kind: 'cifra-club', path: pathname, sourceUrl, title: preview.song.title, artist: preview.song.artist } : null)

  if (savedSong) return <Navigate to={`/musica/${savedSong.id}`} replace />
  if (savedSong === undefined) return null
  if (preview.status === 'offline') {
    return <EmptyState title="Sem conexão" description="Esta cifra ainda não está salva. Conecte-se para abrir, ou abra uma música da sua biblioteca." />
  }
  if (preview.status === 'error') {
    return <EmptyState title="Não deu para abrir esta cifra" description="O Cifra Club não respondeu como esperado. Tente de novo em instantes." />
  }
  if (preview.status === 'loading') return <SongLoading />
  return (
    <SongViewer
      song={convertPreviewSongToViewerSong(preview.song)}
      actions={<SavePreviewButton song={preview.song} />}
    />
  )
}
