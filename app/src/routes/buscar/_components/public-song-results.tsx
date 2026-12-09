import { PublicSongRow } from '../../../components/public-song-row'
import { usePublicSongSearch } from '../../../hooks/use-public-song-search'
import { RemoteResultsSection } from './remote-results-section'

type PublicSongResultsProps = {
  query: string
}

export function PublicSongResults({ query }: PublicSongResultsProps) {
  return (
    <RemoteResultsSection
      title="Cifras públicas"
      search={usePublicSongSearch(query)}
      emptyMessage="Nenhuma cifra pública parecida com essa busca."
      offlineMessage="Sem conexão para buscar cifras públicas."
      errorMessage="O servidor não respondeu. Tente de novo em instantes."
      renderResult={song => (
        <PublicSongRow
          key={song.id}
          songId={song.id}
          title={song.title}
          subtitle={`${song.artist} · cifra de ${song.authorName} (@${song.authorUsername})`}
          musicalKey={song.originalKey}
          authorName={song.authorName}
          authorAvatarUrl={song.authorAvatarUrl}
        />
      )}
    />
  )
}
