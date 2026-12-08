import { buildCifraClubUrl } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { listSavedSourceUrls } from '../../../database/search-library'
import { useCifraClubSearch } from '../../../hooks/use-cifra-club-search'
import type { Setlist } from '../../../database/setlist'
import { CifraClubResultRow } from './cifra-club-result-row'
import { ResultSectionHeader } from './result-section-header'

type CifraClubResultsProps = {
  query: string
  setlist: Setlist | null
}

const MESSAGE_CLASS_NAME = 'mx-0.5 my-1.5 text-[13px] text-text-faint'

export function CifraClubResults({ query, setlist }: CifraClubResultsProps) {
  const search = useCifraClubSearch(query)
  const savedSourceUrls = useLiveQuery(listSavedSourceUrls, [], new Set<string>())
  const spinner = search.status === 'loading' ? <span aria-label="Buscando" className="size-3.5 animate-spin rounded-full border-2 border-surface-active border-t-text-muted" /> : null

  return (
    <section>
      <ResultSectionHeader title="No Cifra Club" aside={spinner} />
      {search.status === 'offline' && <p className={MESSAGE_CLASS_NAME}>Sem conexão. Sua biblioteca continua disponível acima.</p>}
      {search.status === 'error' && <p className={MESSAGE_CLASS_NAME}>O Cifra Club não respondeu. Tente de novo em instantes.</p>}
      {search.status === 'results' && search.results.length === 0 && <p className={MESSAGE_CLASS_NAME}>Nenhuma música encontrada no Cifra Club.</p>}
      {search.status === 'results' &&
        search.results.map(result => (
          <CifraClubResultRow
            key={`${result.artistSlug}/${result.songSlug}`}
            result={result}
            isSaved={savedSourceUrls.has(buildCifraClubUrl(result.artistSlug, result.songSlug))}
            setlist={setlist}
          />
        ))}
    </section>
  )
}
