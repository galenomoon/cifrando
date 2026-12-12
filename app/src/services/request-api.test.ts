import { afterEach, describe, expect, it, vi } from 'vitest'
import { OfflineError } from './offline-error'
import { requestApi } from './request-api'
import { SessionExpiredError } from './session-expired-error'

describe('requestApi', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('sem internet nem tenta a requisição', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    await expect(requestApi('/api/sync')).rejects.toBeInstanceOf(OfflineError)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('envia corpo em JSON e o token da conta', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ status: 200 })
    vi.stubGlobal('fetch', fetchMock)
    await requestApi('/api/sync', { method: 'POST', body: { a: 1 }, token: 'token-ana' })
    expect(fetchMock).toHaveBeenCalledWith('/api/sync', expect.objectContaining({ method: 'POST', body: '{"a":1}', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer token-ana' } }))
  })

  it('falha de rede vira erro de conexão, mas cancelamento continua cancelamento', async () => {
    const abortError = new DOMException('cancelado', 'AbortError')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortError))
    await expect(requestApi('/api/x')).rejects.toBeInstanceOf(OfflineError)
    const controller = new AbortController()
    controller.abort()
    await expect(requestApi('/api/x', { signal: controller.signal })).rejects.toBe(abortError)
  })

  it('401 com token é sessão vencida; sem token é só a resposta', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ status: 401 }))
    await expect(requestApi('/api/x', { token: 'token-ana' })).rejects.toBeInstanceOf(SessionExpiredError)
    expect(await requestApi('/api/x')).toEqual({ status: 401 })
  })
})
