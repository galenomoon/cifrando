import { useEffect, useState } from 'react'
import { describeRequestFailure } from '../utils/describe-request-failure'

export type RemoteSearchState<Result> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'results'; results: Result[] }
  | { status: 'offline' }
  | { status: 'error' }

type SettledSearch<Result> = {
  query: string
  state: RemoteSearchState<Result>
}

export const SEARCH_DEBOUNCE_MS = 250

export function useRemoteSearch<Result>(trimmedQuery: string, search: (query: string, signal: AbortSignal) => Promise<Result[]>): RemoteSearchState<Result> {
  const [settledSearch, setSettledSearch] = useState<SettledSearch<Result> | null>(null)

  useEffect(() => {
    if (!trimmedQuery) return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      search(trimmedQuery, controller.signal)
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
  }, [trimmedQuery, search])

  if (!trimmedQuery) return { status: 'idle' }
  if (settledSearch?.query === trimmedQuery) return settledSearch.state
  return { status: 'loading' }
}
