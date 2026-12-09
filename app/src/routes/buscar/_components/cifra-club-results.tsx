import { buildCifraClubUrl } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { listSavedSourceUrls } from '../../../database/search-library'
import { useCifraClubSearch } from '../../../hooks/use-cifra-club-search'
import type { Setlist } from '../../../database/setlist'
import { CifraClubResultRow } from './cifra-club-result-row'
import { RemoteResultsSection } from './remote-results-section'

type CifraClubResultsProps = {
  query: string
  setlist: Setlist | null
}

export function CifraClubResults({ query, setlist }: CifraClubResultsProps) {
  const search = useCifraClubSearch(query)
  const savedSourceUrls = useLiveQuery(listSavedSourceUrls, [], new Set<string>())
  return (
    <RemoteResultsSection
      title="No Cifra Club"
      search={search}
      emptyMessage="Nenhuma música encontrada no Cifra Club."
      offlineMessage="Sem conexão. Sua biblioteca continua disponível acima."
      errorMessage="O Cifra Club não respondeu. Tente de novo em instantes."
      renderResult={result => (
        <CifraClubResultRow
          key={`${result.artistSlug}/${result.songSlug}`}
          result={result}
          isSaved={savedSourceUrls.has(buildCifraClubUrl(result.artistSlug, result.songSlug))}
          setlist={setlist}
        />
      )}
    />
  )
}
