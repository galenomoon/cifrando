import { useLiveQuery } from 'dexie-react-hooks'
import { searchLibrary } from '../../../database/search-library'
import type { Setlist } from '../../../database/setlist'
import { LibraryResultRow } from './library-result-row'
import { ResultSectionHeader } from './result-section-header'

type LibraryResultsProps = {
  query: string
  setlist: Setlist | null
}

export function LibraryResults({ query, setlist }: LibraryResultsProps) {
  const songs = useLiveQuery(() => searchLibrary(query), [query])
  return (
    <section>
      <ResultSectionHeader title="Na sua biblioteca" aside={songs ? <span>{songs.length}</span> : null} />
      {songs?.length === 0 && <p className="mx-0.5 my-1.5 text-[13px] text-text-faint">Nada salvo com “{query.trim()}”.</p>}
      {songs?.map(song => (
        <LibraryResultRow key={song.id} song={song} setlist={setlist} />
      ))}
    </section>
  )
}
