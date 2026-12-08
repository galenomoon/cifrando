import { ListMusic, Search, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PageContainer } from '../../components/page-container'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { useSearchSetlistContext } from '../../hooks/use-search-setlist-context'
import { CifraClubResults } from './_components/cifra-club-results'
import { LibraryResults } from './_components/library-results'

export function BuscarPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const setlist = useSearchSetlistContext()

  function changeQuery(nextQuery: string) {
    setQuery(nextQuery)
    setSearchParams(
      currentParams => {
        const nextParams = new URLSearchParams(currentParams)
        if (nextQuery) nextParams.set('q', nextQuery)
        if (!nextQuery) nextParams.delete('q')
        return nextParams
      },
      { replace: true },
    )
  }

  return (
    <PageContainer>
      <div className="sticky top-0 z-10 bg-surface pt-3 pb-2">
        <label className="flex h-[46px] items-center gap-2.5 rounded-xl bg-surface-hover px-3 text-text-faint focus-within:ring-1 focus-within:ring-accent">
          <Search size={18} strokeWidth={ICON_STROKE_WIDTH} />
          <input
            ref={searchInputRef}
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
            <button type="button" aria-label="Limpar busca" onClick={() => {
                changeQuery('')
                searchInputRef.current?.focus()
              }} className="grid size-8 place-items-center text-text-faint hover:text-text">
              <X size={16} strokeWidth={ICON_STROKE_WIDTH} />
            </button>
          )}
        </label>
        {setlist && (
          <p className="flex items-center gap-1.5 px-0.5 pt-2 text-[12.5px] text-accent">
            <ListMusic size={14} strokeWidth={ICON_STROKE_WIDTH} />
            <span className="min-w-0 flex-1 truncate">
              Adicionando a <strong>{setlist.name}</strong> · cada toque entra no fim
            </span>
            <Link to={`/repertorios/${setlist.id}`} className="h-7 rounded-md px-2.5 leading-7 text-text-muted hover:bg-surface-hover hover:text-text">
              Concluir
            </Link>
          </p>
        )}
      </div>
      {!query.trim() && (
        <p className="mt-4 text-[12.5px] leading-normal text-text-faint">
          A busca olha primeiro na sua biblioteca, que funciona offline, e depois no Cifra Club.
        </p>
      )}
      {query.trim() && <LibraryResults query={query} setlist={setlist} />}
      {query.trim() && <CifraClubResults query={query} setlist={setlist} />}
    </PageContainer>
  )
}
