import { buildApiUrl } from './api-origin'
import { OfflineError } from './offline-error'
import { SessionExpiredError } from './session-expired-error'

type ApiRequestOptions = {
  method?: string
  body?: unknown
  token?: string
  signal?: AbortSignal
}

export async function requestApi(path: string, { method = 'GET', body, token, signal }: ApiRequestOptions = {}) {
  if (!navigator.onLine) throw new OfflineError()
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(buildApiUrl(path), { method, headers, signal, body: body === undefined ? undefined : JSON.stringify(body) }).catch((error: unknown) => {
    if (signal?.aborted) throw error
    throw new OfflineError()
  })
  if (response.status === 401 && token) throw new SessionExpiredError()
  return response
}
