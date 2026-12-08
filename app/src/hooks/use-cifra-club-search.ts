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

export const SEARCH_DEBOUNCE_MS = 250

export function useCifraClubSearch(query: string): CifraClubSearchState {
  const [state, setState] = useState<CifraClubSearchState>({ status: 'idle' })
  const trimmedQuery = query.trim()

  useEffect(() => {
    if (!trimmedQuery) {
      setState({ status: 'idle' })
      return
    }
    setState({ status: 'loading' })
    const controller = new AbortController()
    const timer = setTimeout(() => {
      searchCifraClub(trimmedQuery, controller.signal)
        .then(results => setState({ status: 'results', results }))
        .catch((error: unknown) => {
          const failure = describeRequestFailure(error)
          if (failure) setState({ status: failure })
        })
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [trimmedQuery])

  return state
}
