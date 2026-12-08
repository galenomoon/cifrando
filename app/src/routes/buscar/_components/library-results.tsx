import { useLiveQuery } from 'dexie-react-hooks'
import { SongListItem } from '../../../components/song-list-item'
import { searchLibrary } from '../../../database/search-library'
import { ResultSectionHeader } from './result-section-header'

type LibraryResultsProps = {
  query: string
}

export function LibraryResults({ query }: LibraryResultsProps) {
  const songs = useLiveQuery(() => searchLibrary(query), [query])
  return (
    <section>
      <ResultSectionHeader title="Na sua biblioteca" aside={songs ? <span>{songs.length}</span> : null} />
      {songs?.length === 0 && <p className="mx-0.5 my-1.5 text-[13px] text-text-faint">Nada salvo com “{query.trim()}”.</p>}
      {songs?.map(song => (
        <SongListItem key={song.id} to={`/musica/${song.id}`} title={song.title} subtitle={song.artist} />
      ))}
    </section>
  )
}
