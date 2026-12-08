import { Search } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { PageContainer } from '../../components/page-container'
import { NewCompositionButton } from '../../components/new-composition-button'
import { PageHeader } from '../../components/page-header'
import { SongListItem } from '../../components/song-list-item'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { useLibrarySongs } from '../../hooks/use-library-songs'
import { describeSongOrigin } from '../../utils/describe-song-origin'

export function BibliotecaPage() {
  const songs = useLibrarySongs()
  return (
    <PageContainer>
      <div className="flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <PageHeader title="Biblioteca" description="Abre na hora, com ou sem internet." />
        </div>
        <div className="mb-3.5">
          <NewCompositionButton />
        </div>
      </div>
      <Link
        to="/buscar"
        className="my-1 mb-3 flex h-11 w-full items-center gap-2.5 rounded-xl bg-surface-hover px-3.5 text-[15px] text-text-faint"
      >
        <Search size={18} strokeWidth={ICON_STROKE_WIDTH} />
        Buscar música ou artista
      </Link>
      {songs?.length === 0 && (
        <EmptyState
          title="Biblioteca vazia"
          description="Busque uma música e toque em Salvar. Ela fica neste aparelho e abre mesmo sem internet."
        />
      )}
      <div className="flex flex-col">
        {songs?.map(song => (
          <SongListItem
            key={song.id}
            to={`/musica/${song.id}`}
            title={song.title}
            subtitle={`${song.artist} · ${describeSongOrigin(song.origin)}`}
            musicalKey={song.playingKey}
            isTransposed={song.isTransposed}
          />
        ))}
      </div>
    </PageContainer>
  )
}
