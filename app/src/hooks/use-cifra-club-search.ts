import { searchCifraClub } from '../services/cifra-club-api'
import type { CifraClubSearchResult } from '../services/cifra-club-api'
import { useRemoteSearch } from './use-remote-search'
import type { RemoteSearchState } from './use-remote-search'

export type CifraClubSearchState = RemoteSearchState<CifraClubSearchResult>

export function useCifraClubSearch(query: string): CifraClubSearchState {
  return useRemoteSearch(query.trim(), searchCifraClub)
}
