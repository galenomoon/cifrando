import { afterEach, describe, expect, it, vi } from 'vitest'
import { readMidiSyncState } from '../stores/midi-sync-store'
import { listenToMidiSync } from './listen-to-midi-sync'

type MidiEventHandler = (event: { payload: number[] }) => void

const listen = vi.hoisted(() => vi.fn())

vi.mock('@tauri-apps/api/event', () => ({ listen }))

describe('ouvir o MIDI do Logic', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, '__TAURI_INTERNALS__')
    vi.clearAllMocks()
  })

  it('fora do app de Mac não escuta nada', async () => {
    await listenToMidiSync()
    expect(listen).not.toHaveBeenCalled()
  })

  it('no app de Mac repassa cada mensagem MIDI para o estado do Logic', async () => {
    Object.assign(window, { __TAURI_INTERNALS__: {} })
    await listenToMidiSync()
    expect(listen).toHaveBeenCalledWith('midi-sync-message', expect.any(Function))
    const handleMidiEvent: MidiEventHandler = listen.mock.calls[0][1]
    handleMidiEvent({ payload: [0xfa] })
    expect(readMidiSyncState()).toEqual({ hasSignal: true, isPlaying: true, bar: 1 })
  })
})
