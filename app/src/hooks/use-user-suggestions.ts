import { useEffect, useState } from 'react'
import { searchUsers } from '../services/setlist-sharing-api'
import type { UserSuggestion } from '../services/setlist-sharing-api'

const SUGGESTION_DEBOUNCE_MS = 250
const MINIMUM_QUERY_LENGTH = 2

export function useUserSuggestions(query: string) {
  const [settled, setSettled] = useState<{ query: string; users: UserSuggestion[] } | null>(null)
  const trimmedQuery = query.trim()

  useEffect(() => {
    if (trimmedQuery.replace(/^@/, '').length < MINIMUM_QUERY_LENGTH) return
    let isCurrent = true
    const timer = setTimeout(() => {
      searchUsers(trimmedQuery)
        .then(users => {
          if (isCurrent) setSettled({ query: trimmedQuery, users })
        })
        .catch(() => undefined)
    }, SUGGESTION_DEBOUNCE_MS)
    return () => {
      isCurrent = false
      clearTimeout(timer)
    }
  }, [trimmedQuery])

  if (settled?.query !== trimmedQuery) return []
  return settled.users
}
