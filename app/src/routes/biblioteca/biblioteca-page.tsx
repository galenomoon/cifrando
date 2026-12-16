import { filterLibrarySongsByVisibility } from '@cifrando/core'
import { Search } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { PageContainer } from '../../components/page-container'
import { NewCompositionButton } from '../../components/new-composition-button'
import { PageHeader } from '../../components/page-header'
import { SegmentedControl } from '../../components/segmented-control'
import { SongListItem } from '../../components/song-list-item'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { useLibrarySongs } from '../../hooks/use-library-songs'
import { describeSongOrigin } from '../../utils/describe-song-origin'
import { formatSongCount } from '../../utils/format-song-count'
import { LibrarySortControl } from './_components/library-sort-control'
import { RecentSongs } from './_components/recent-songs'
import { EMPTY_FILTER_MESSAGES, LIBRARY_VISIBILITY_OPTIONS } from './_constants/library-visibility-options'
import { useVisibilityFilter } from './_hooks/use-visibility-filter'

export function BibliotecaPage() {
  const songs = useLibrarySongs()
  const { filter, changeFilter } = useVisibilityFilter()
  const visibleSongs = filterLibrarySongsByVisibility(songs ?? [], filter)
  return (
    <PageContainer>
      <PageHeader title="Biblioteca" description="Abre na hora, com ou sem internet." action={<NewCompositionButton />} />
      <Link
        to="/buscar"
        className="my-1 mb-3 flex h-11 w-full items-center gap-2.5 rounded-xl bg-surface-hover px-3.5 text-[15px] text-text-faint"
      >
        <Search size={18} strokeWidth={ICON_STROKE_WIDTH} />
        Buscar na biblioteca e no Cifra Club
      </Link>
      <RecentSongs />
      {songs && songs.length > 1 && (
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <SegmentedControl label="Filtrar por visibilidade" options={LIBRARY_VISIBILITY_OPTIONS} value={filter} onChange={changeFilter} />
          <span className="flex-1" />
          <LibrarySortControl />
          <span className="w-full px-0.5 text-[12.5px] text-text-faint">{formatSongCount(visibleSongs.length)}</span>
        </div>
      )}
      {songs?.length === 0 && (
        <EmptyState
          title="Biblioteca vazia"
          description="Busque uma música e toque em Salvar. Ela fica neste aparelho e abre mesmo sem internet."
        />
      )}
      {songs && songs.length > 0 && visibleSongs.length === 0 && filter !== 'all' && (
        <EmptyState title={EMPTY_FILTER_MESSAGES[filter].title} description={EMPTY_FILTER_MESSAGES[filter].description} />
      )}
      <div className="flex flex-col">
        {visibleSongs.map(song => (
          <SongListItem
            key={song.id}
            songId={song.id}
            title={song.title}
            subtitle={`${song.artist} · ${describeSongOrigin(song.origin)}`}
            visibility={song.visibility}
          />
        ))}
      </div>
    </PageContainer>
  )
}
