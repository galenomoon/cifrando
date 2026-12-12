import { buildCifraClubUrl } from '@cifrando/core'
import { Link } from 'react-router'
import { ArtistPhoto } from '../../../components/artist-photo'
import type { Setlist } from '../../../database/setlist'
import type { CifraClubSearchResult } from '../../../services/cifra-club-api'
import { importCifraClubSongToSetlist } from '../_utils/import-cifra-club-song-to-setlist'
import { SaveSearchResultButton } from './save-search-result-button'
import { SetlistCandidateRow } from './setlist-candidate-row'

type CifraClubResultRowProps = {
  result: CifraClubSearchResult
  isSaved: boolean
  setlist: Setlist | null
}

export function CifraClubResultRow({ result, isSaved, setlist }: CifraClubResultRowProps) {
  const photo = <ArtistPhoto artist={result.artist} imageUrl={result.imageUrl} />
  if (setlist) {
    return (
      <SetlistCandidateRow
        title={result.title}
        subtitle={result.artist}
        thumb={photo}
        onAdd={() => importCifraClubSongToSetlist(setlist, buildCifraClubUrl(result.artistSlug, result.songSlug))}
      />
    )
  }
  return (
    <div className="flex min-h-[58px] items-center gap-3 border-b border-border py-1.5">
      {photo}
      <Link to={`/cifra-club/${result.artistSlug}/${result.songSlug}`} className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{result.title}</span>
        <span className="block truncate text-[12.5px] text-text-faint">{result.artist}</span>
      </Link>
      <SaveSearchResultButton result={result} isSaved={isSaved} />
    </div>
  )
}
