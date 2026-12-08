import { OfflineError } from '../services/offline-error'

export type RequestFailure = 'offline' | 'error'

export function describeRequestFailure(error: unknown): RequestFailure | null {
  if (error instanceof DOMException && error.name === 'AbortError') return null
  if (error instanceof OfflineError) return 'offline'
  return 'error'
}
