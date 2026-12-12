import { STOPPED_MIDI_TRANSPORT, applyMidiMessage, readBarNumber } from '@cifrando/core'

export type MidiSyncState = {
  hasSignal: boolean
  isPlaying: boolean
  bar: number
}

const listeners = new Set<() => void>()
let transport = STOPPED_MIDI_TRANSPORT
let state: MidiSyncState = { hasSignal: false, isPlaying: false, bar: 1 }

export function receiveMidiSyncMessage(message: number[]) {
  transport = applyMidiMessage(transport, message)
  const isPlaying = transport.isPlaying
  const bar = readBarNumber(transport.clockTicks)
  if (state.hasSignal && state.isPlaying === isPlaying && state.bar === bar) return
  state = { hasSignal: true, isPlaying, bar }
  listeners.forEach(notify => notify())
}

export function readMidiSyncState() {
  return state
}

export function subscribeToMidiSync(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
