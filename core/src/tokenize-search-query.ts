import { normalizeSearchText } from './normalize-search-text'

const MINIMUM_TOKEN_LENGTH = 2
const MAXIMUM_TOKENS = 8

export function tokenizeSearchQuery(query: string): string[] {
  const tokens = normalizeSearchText(query)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(token => token.length >= MINIMUM_TOKEN_LENGTH)
  return [...new Set(tokens)].slice(0, MAXIMUM_TOKENS)
}
