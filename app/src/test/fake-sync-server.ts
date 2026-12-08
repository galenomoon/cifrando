import { createEmptySyncChanges } from '@cifrando/core'
import type { SyncChanges, SyncRequest } from '@cifrando/core'
import { vi } from 'vitest'

type FakeServerOptions = {
  respondWith?: Partial<SyncChanges>
  status?: number
  importedContent?: string
  onSync?: () => Promise<void>
}

export function installFakeSyncServer({ respondWith = {}, status = 200, importedContent = '', onSync }: FakeServerOptions = {}) {
  const receivedRequests: SyncRequest[] = []
  const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
    if (url.includes('/api/import/cifra-club')) {
      return { ok: true, status: 200, json: async () => ({ title: 'x', artist: 'x', key: 'D', content: importedContent }) }
    }
    receivedRequests.push(JSON.parse(String(init.body)))
    await onSync?.()
    return { ok: status < 400, status, json: async () => ({ cursor: 777, changes: { ...createEmptySyncChanges(), ...respondWith } }) }
  })
  vi.stubGlobal('fetch', fetchMock)
  return { receivedRequests, fetchMock }
}
