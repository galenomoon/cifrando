import { Search, X } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { PageContainer } from '../../components/page-container'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { CifraClubResults } from './_components/cifra-club-results'
import { LibraryResults } from './_components/library-results'

export function BuscarPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''

  function changeQuery(nextQuery: string) {
    setSearchParams(nextQuery ? { q: nextQuery } : {}, { replace: true })
  }

  return (
    <PageContainer>
      <div className="sticky top-0 z-10 bg-surface pt-3 pb-2">
        <label className="flex h-[46px] items-center gap-2.5 rounded-xl bg-surface-hover px-3 text-text-faint focus-within:ring-1 focus-within:ring-accent">
          <Search size={18} strokeWidth={ICON_STROKE_WIDTH} />
          <input
            type="search"
            autoFocus
            aria-label="Buscar"
            placeholder="Música, artista ou trecho"
            autoComplete="off"
            value={query}
            onChange={event => changeQuery(event.target.value)}
            className="min-w-0 flex-1 border-0 bg-transparent text-base text-text outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" aria-label="Limpar busca" onClick={() => changeQuery('')} className="grid size-8 place-items-center text-text-faint hover:text-text">
              <X size={16} strokeWidth={ICON_STROKE_WIDTH} />
            </button>
          )}
        </label>
      </div>
      {!query.trim() && (
        <p className="mt-4 text-[12.5px] leading-normal text-text-faint">
          A busca olha primeiro na sua biblioteca, que funciona offline, e depois no Cifra Club.
        </p>
      )}
      {query.trim() && <LibraryResults query={query} />}
      {query.trim() && <CifraClubResults query={query} />}
    </PageContainer>
  )
}
