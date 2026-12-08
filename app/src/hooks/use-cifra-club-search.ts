import { useEffect, useState } from 'react'
import { searchCifraClub } from '../services/cifra-club-api'
import type { CifraClubSearchResult } from '../services/cifra-club-api'
import { OfflineError } from '../services/offline-error'

export type CifraClubSearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'results'; results: CifraClubSearchResult[] }
  | { status: 'offline' }
  | { status: 'error' }

export const SEARCH_DEBOUNCE_MS = 250

function describeSearchFailure(error: unknown): CifraClubSearchState | null {
  if (error instanceof DOMException && error.name === 'AbortError') return null
  if (error instanceof OfflineError) return { status: 'offline' }
  return { status: 'error' }
}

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
          const failureState = describeSearchFailure(error)
          if (failureState) setState(failureState)
        })
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [trimmedQuery])

  return state
}
