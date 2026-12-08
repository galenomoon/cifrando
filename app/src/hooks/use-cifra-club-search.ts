import { useEffect, useState } from 'react'
import { searchCifraClub } from '../services/cifra-club-api'
import type { CifraClubSearchResult } from '../services/cifra-club-api'
import { describeRequestFailure } from '../utils/describe-request-failure'

export type CifraClubSearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'results'; results: CifraClubSearchResult[] }
  | { status: 'offline' }
  | { status: 'error' }

type SettledSearch = {
  query: string
  state: CifraClubSearchState
}

export const SEARCH_DEBOUNCE_MS = 250

export function useCifraClubSearch(query: string): CifraClubSearchState {
  const [settledSearch, setSettledSearch] = useState<SettledSearch | null>(null)
  const trimmedQuery = query.trim()

  useEffect(() => {
    if (!trimmedQuery) return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      searchCifraClub(trimmedQuery, controller.signal)
        .then(results => setSettledSearch({ query: trimmedQuery, state: { status: 'results', results } }))
        .catch((error: unknown) => {
          const failure = describeRequestFailure(error)
          if (failure) setSettledSearch({ query: trimmedQuery, state: { status: failure } })
        })
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [trimmedQuery])

  if (!trimmedQuery) return { status: 'idle' }
  if (settledSearch?.query === trimmedQuery) return settledSearch.state
  return { status: 'loading' }
}
