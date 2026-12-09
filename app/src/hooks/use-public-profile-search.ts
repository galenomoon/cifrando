import { normalizeUsername } from '@cifrando/core'
import { searchPublicProfiles } from '../services/public-profile-api'
import type { PublicProfileSummary } from '../services/public-profile-api'
import { useRemoteSearch } from './use-remote-search'
import type { RemoteSearchState } from './use-remote-search'

const MINIMUM_QUERY_LENGTH = 2

export function usePublicProfileSearch(query: string): RemoteSearchState<PublicProfileSummary> {
  const normalizedQuery = normalizeUsername(query)
  return useRemoteSearch(normalizedQuery.length < MINIMUM_QUERY_LENGTH ? '' : normalizedQuery, searchPublicProfiles)
}
