import { beforeEach, describe, expect, it, vi } from 'vitest'
import { OfflineError } from '../services/offline-error'
import { SharingRequestError } from '../services/sharing-request-error'
import { readCurrentToast } from '../stores/toast-store'
import { requestSync } from '../sync/sync-scheduler'
import { runSharingAction } from './run-sharing-action'

vi.mock('../sync/sync-scheduler', () => ({ requestSync: vi.fn() }))

describe('Ação de compartilhamento', () => {
  beforeEach(() => vi.mocked(requestSync).mockClear())

  it('avisa o sucesso e sincroniza na hora', async () => {
    expect(await runSharingAction(async () => undefined, 'Link copiado')).toBe(true)
    expect(readCurrentToast()?.message).toBe('Link copiado')
    expect(requestSync).toHaveBeenCalledWith(0)
  })

  it('explica que compartilhar precisa de internet', async () => {
    expect(await runSharingAction(() => Promise.reject(new OfflineError()), 'Link copiado')).toBe(false)
    expect(readCurrentToast()?.message).toBe('Sem conexão: compartilhar precisa de internet')
    expect(requestSync).not.toHaveBeenCalled()
  })

  it('mostra o motivo que o servidor deu', async () => {
    expect(await runSharingAction(() => Promise.reject(new SharingRequestError('Só o dono convida pessoas')), 'Link copiado')).toBe(false)
    expect(readCurrentToast()?.message).toBe('Só o dono convida pessoas')
  })

  it('falha em silêncio quando o erro é outro', async () => {
    await runSharingAction(async () => undefined, 'Antes')
    expect(await runSharingAction(() => Promise.reject(new Error('sessão expirada')), 'Depois')).toBe(false)
    expect(readCurrentToast()?.message).toBe('Antes')
  })
})
