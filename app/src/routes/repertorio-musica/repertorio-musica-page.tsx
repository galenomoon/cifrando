import { Play } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useRecordHistory } from '../../hooks/use-record-history'
import { useRegisterTab } from '../../hooks/use-register-tab'
import { EmptyState } from '../../components/empty-state'
import { SongViewer } from '../../components/song-viewer/song-viewer'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { listSetlistItems } from '../../database/setlists-repository'
import { readSetlistSong } from '../../database/setlist-song'
import { usePageKeyNavigation } from '../../hooks/use-page-key-navigation'
import { requestStageFullscreen } from '../../utils/enter-stage'
import { convertSetlistSongToViewerSong } from '../../utils/to-viewer-song'
import { SaveSharedSongButton } from './_components/save-shared-song-button'
import { SetlistContextBar } from './_components/setlist-context-bar'

function buildItemPath(setlistId: string, itemId: string | undefined) {
  if (!itemId) return null
  return `/repertorios/${setlistId}/musica/${itemId}`
}

export function RepertorioMusicaPage() {
  const { setlistId = '', itemId = '' } = useParams()
  const navigate = useNavigate()
  const setlistSong = useLiveQuery(() => readSetlistSong(setlistId, itemId), [setlistId, itemId])
  useRegisterTab(setlistSong === null ? null : setlistSong ? `${setlistSong.song.title} · ${setlistSong.setlist.name}` : 'Repertório', `repertorio-musica:${setlistId}`)
  const song = setlistSong?.song
  useRecordHistory(song ? { key: song.id, kind: 'song', path: `/repertorios/${setlistId}/musica/${itemId}`, sourceUrl: song.sourceUrl, title: song.title, artist: song.artist } : null)
  usePageKeyNavigation(buildItemPath(setlistId, setlistSong?.previous?.itemId), buildItemPath(setlistId, setlistSong?.next?.itemId))

  useEffect(() => {
    document.querySelector('[data-scroll-container]')?.scrollTo({ top: 0 })
  }, [itemId])

  if (setlistSong === undefined) return null
  if (setlistSong === null)
    return <EmptyState title="Música não encontrada neste repertório" description="Ela pode ter saído do repertório ou da biblioteca." />

  async function playFromThisSong() {
    const items = await listSetlistItems(setlistId)
    requestStageFullscreen()
    navigate(`/palco/${setlistId}/${items.findIndex(item => item.id === itemId)}`)
  }

  return (
    <SongViewer
      song={convertSetlistSongToViewerSong(setlistSong.song, setlistSong.item.id)}
      contextBar={<SetlistContextBar setlistSong={setlistSong} />}
      librarySongId={setlistSong.song.id}
      backPath={`/repertorios/${setlistId}`}
      actions={
        <>
          <SaveSharedSongButton song={setlistSong.song} />
          <button
            type="button"
            onClick={playFromThisSong}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-interactive px-3 text-[13px] font-medium text-on-interactive hover:brightness-110"
          >
            <Play size={15} strokeWidth={ICON_STROKE_WIDTH} fill="currentColor" />
            Palco
          </button>
        </>
      }
    />
  )
}
