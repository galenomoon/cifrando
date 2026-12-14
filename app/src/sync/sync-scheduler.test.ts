import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readSyncStatus, updateSyncStatus } from './sync-status-store'

const { runSyncMock, readSessionMock, countPendingChangesMock } = vi.hoisted(() => ({
  runSyncMock: vi.fn(),
  readSessionMock: vi.fn(),
  countPendingChangesMock: vi.fn(),
}))

vi.mock('./run-sync', () => ({ runSync: runSyncMock }))
vi.mock('../database/meta-repository', () => ({ readSession: readSessionMock }))
vi.mock('./count-pending-changes', () => ({ countPendingChanges: countPendingChangesMock }))

const { requestSync, startSyncLoop } = await import('./sync-scheduler')

function createPendingSync() {
  let finishSync: (outcome: string) => void = () => undefined
  runSyncMock.mockImplementationOnce(() => new Promise(resolve => (finishSync = resolve)))
  return (outcome: string) => finishSync(outcome)
}

function setVisibility(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state)
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('agenda do sync', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    runSyncMock.mockReset().mockResolvedValue('synced')
    readSessionMock.mockReset().mockResolvedValue({ token: 'token-ana' })
    countPendingChangesMock.mockReset().mockResolvedValue(0)
    updateSyncStatus('signed-out')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('junta escritas seguidas num sync só depois de uma pausa', async () => {
    requestSync()
    await vi.advanceTimersByTimeAsync(1000)
    requestSync()
    await vi.advanceTimersByTimeAsync(1999)
    expect(runSyncMock).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(runSyncMock).toHaveBeenCalledTimes(1)
    expect(readSyncStatus().state).toBe('synced')
  })

  it('pedido durante um sync em andamento roda de novo quando ele termina', async () => {
    const finishFirstSync = createPendingSync()
    requestSync(0)
    await vi.advanceTimersByTimeAsync(0)
    expect(readSyncStatus().state).toBe('syncing')
    requestSync(0)
    await vi.advanceTimersByTimeAsync(0)
    expect(runSyncMock).toHaveBeenCalledTimes(1)
    finishFirstSync('offline')
    await vi.advanceTimersByTimeAsync(0)
    expect(runSyncMock).toHaveBeenCalledTimes(2)
  })

  it('sem conta não mostra "sincronizando"', async () => {
    readSessionMock.mockResolvedValue(null)
    runSyncMock.mockResolvedValue('signed-out')
    const states: string[] = []
    const { subscribeToSyncStatus } = await import('./sync-status-store')
    const unsubscribe = subscribeToSyncStatus(() => states.push(readSyncStatus().state))
    requestSync(0)
    await vi.advanceTimersByTimeAsync(0)
    unsubscribe()
    expect(states).toEqual(['signed-out'])
  })

  it('o laço sincroniza quando há pendências, a cada minuto, ao voltar a internet, e ao voltar para o app', async () => {
    countPendingChangesMock.mockResolvedValueOnce(2)
    const stopSyncLoop = startSyncLoop()
    await vi.advanceTimersByTimeAsync(1999)
    expect(runSyncMock).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(runSyncMock).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(58_000)
    await vi.advanceTimersByTimeAsync(1)
    expect(runSyncMock).toHaveBeenCalledTimes(2)
    window.dispatchEvent(new Event('online'))
    await vi.advanceTimersByTimeAsync(0)
    expect(runSyncMock).toHaveBeenCalledTimes(3)
    setVisibility('hidden')
    await vi.advanceTimersByTimeAsync(0)
    expect(runSyncMock).toHaveBeenCalledTimes(3)
    setVisibility('visible')
    await vi.advanceTimersByTimeAsync(0)
    expect(runSyncMock).toHaveBeenCalledTimes(4)
    window.dispatchEvent(new Event('offline'))
    expect(readSyncStatus().state).toBe('offline')
    stopSyncLoop()
    window.dispatchEvent(new Event('online'))
    await vi.advanceTimersByTimeAsync(120_000)
    expect(runSyncMock).toHaveBeenCalledTimes(4)
  })

  it('sem pendências o laço não agenda sync extra', async () => {
    const stopSyncLoop = startSyncLoop()
    await vi.advanceTimersByTimeAsync(5000)
    expect(runSyncMock).toHaveBeenCalledTimes(1)
    stopSyncLoop()
  })
})
