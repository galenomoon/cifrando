import { searchPublicSongs } from '../services/public-profile-api'
import type { PublicSongSearchResult } from '../services/public-profile-api'
import { useRemoteSearch } from './use-remote-search'
import type { RemoteSearchState } from './use-remote-search'

const MINIMUM_QUERY_LENGTH = 2

export function usePublicSongSearch(query: string): RemoteSearchState<PublicSongSearchResult> {
  const trimmedQuery = query.trim()
  return useRemoteSearch(trimmedQuery.length < MINIMUM_QUERY_LENGTH ? '' : trimmedQuery, searchPublicSongs)
}
