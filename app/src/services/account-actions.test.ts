import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../database/cifrando-database'
import { readSession, saveSession } from '../database/meta-repository'
import { openTab, readOpenTabs } from '../stores/open-tabs-store'
import { requestSync } from '../sync/sync-scheduler'
import { readSyncStatus } from '../sync/sync-status-store'
import { installFakeSyncServer } from '../test/fake-sync-server'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'
import { signIn, signOut, signUp } from './account-actions'

vi.mock('../sync/sync-scheduler', () => ({ requestSync: vi.fn() }))

const SESSION = { token: 'token-ana', user: { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana' } }

describe('entrar na conta', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('entrar ou criar conta guarda a sessão e já marca como sincronizando', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => SESSION }))
    expect(await signIn({ email: 'ana@exemplo.com', password: 'segredo123' })).toEqual(SESSION)
    expect(await readSession()).toEqual(SESSION)
    expect(readSyncStatus().state).toBe('syncing')
    expect(requestSync).toHaveBeenCalledWith(0)
    expect(await signUp({ email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana', password: 'segredo123' })).toEqual(SESSION)
  })
})

describe('sair da conta', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('sem conta já está fora', async () => {
    const { fetchMock } = installFakeSyncServer()
    expect(await signOut()).toEqual({ status: 'signed-out' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('com mudanças que não subiram, avisa quantas são e não apaga nada', async () => {
    await seedShow()
    await saveSession(SESSION)
    installFakeSyncServer({ status: 500 })
    expect(await signOut()).toEqual({ status: 'has-pending-changes', pendingCount: 8 })
    expect(await readSession()).toEqual(SESSION)
  })

  it('descartando as pendências, apaga os dados do aparelho e as abas abertas', async () => {
    await seedShow()
    await saveSession(SESSION)
    openTab({ key: 'repertorio', path: '/repertorios/1', title: 'Bar do Zé' })
    const { fetchMock } = installFakeSyncServer({ status: 500 })
    expect(await signOut({ discardPendingChanges: true })).toEqual({ status: 'signed-out' })
    expect(fetchMock).toHaveBeenCalledWith('/api/auth/logout', expect.objectContaining({ method: 'POST' }))
    expect(await readSession()).toBeNull()
    expect(await database.songs.count()).toBe(0)
    expect(readOpenTabs()).toEqual([])
    expect(readSyncStatus().state).toBe('signed-out')
  })
})
