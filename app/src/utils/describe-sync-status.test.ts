import { describe, expect, it } from 'vitest'
import { describeSyncStatus } from './describe-sync-status'

describe('describeSyncStatus', () => {
  it('sem conta fica só no aparelho', () => {
    expect(describeSyncStatus('signed-out', 3, false)).toEqual({ label: 'Só neste aparelho', tone: 'neutral' })
  })

  it('descreve cada estado com conta', () => {
    expect(describeSyncStatus('syncing', 0, true).label).toBe('Sincronizando…')
    expect(describeSyncStatus('synced', 0, true)).toEqual({ label: 'Sincronizado', tone: 'ok' })
    expect(describeSyncStatus('synced', 1, true).label).toBe('1 alteração na fila')
    expect(describeSyncStatus('offline', 4, true)).toEqual({ label: 'Offline · 4 alterações na fila', tone: 'warning' })
    expect(describeSyncStatus('offline', 0, true).label).toBe('Offline · tudo disponível')
    expect(describeSyncStatus('expired', 0, true).label).toBe('Entre de novo para sincronizar')
    expect(describeSyncStatus('error', 0, true).label).toBe('Não sincronizou: tentando de novo')
  })
})
