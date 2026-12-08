import { Link } from 'react-router'
import { SongThumb } from '../../../components/song-thumb'
import type { CifraClubSearchResult } from '../../../services/cifra-club-api'
import { SaveSearchResultButton } from './save-search-result-button'

type CifraClubResultRowProps = {
  result: CifraClubSearchResult
  isSaved: boolean
}

export function CifraClubResultRow({ result, isSaved }: CifraClubResultRowProps) {
  return (
    <div className="flex min-h-[58px] items-center gap-3 border-b border-border py-1.5">
      <SongThumb title={result.title} />
      <Link to={`/cifra-club/${result.artistSlug}/${result.songSlug}`} className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{result.title}</span>
        <span className="block truncate text-[12.5px] text-text-faint">{result.artist}</span>
      </Link>
      <SaveSearchResultButton result={result} isSaved={isSaved} />
    </div>
  )
}
