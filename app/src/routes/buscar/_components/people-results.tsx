import { usePublicProfileSearch } from '../../../hooks/use-public-profile-search'
import { PeopleResultRow } from './people-result-row'
import { RemoteResultsSection } from './remote-results-section'

type PeopleResultsProps = {
  query: string
}

export function PeopleResults({ query }: PeopleResultsProps) {
  return (
    <RemoteResultsSection
      title="Pessoas"
      search={usePublicProfileSearch(query)}
      emptyMessage="Ninguém com esse nome ou @."
      offlineMessage="Sem conexão para buscar pessoas."
      errorMessage="O servidor não respondeu. Tente de novo em instantes."
      renderResult={person => <PeopleResultRow key={person.username} person={person} />}
    />
  )
}
