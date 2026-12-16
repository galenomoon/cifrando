import { DEFAULT_BEATS_PER_BAR } from './tempo'
export type MidiTransport = {
  isPlaying: boolean
  clockTicks: number
}

export const MIDI_CLOCKS_PER_QUARTER_NOTE = 24
const MIDI_CLOCKS_PER_SIXTEENTH_NOTE = MIDI_CLOCKS_PER_QUARTER_NOTE / 4

const SONG_POSITION_POINTER = 0xf2
const TIMING_CLOCK = 0xf8
const START = 0xfa
const CONTINUE = 0xfb
const STOP = 0xfc

export const STOPPED_MIDI_TRANSPORT: MidiTransport = { isPlaying: false, clockTicks: 0 }

function readSongPositionTicks(message: number[]) {
  const sixteenthNotes = (message[1] ?? 0) | ((message[2] ?? 0) << 7)
  return sixteenthNotes * MIDI_CLOCKS_PER_SIXTEENTH_NOTE
}

export function applyMidiMessage(transport: MidiTransport, message: number[]): MidiTransport {
  const status = message[0]
  if (status === TIMING_CLOCK) return transport.isPlaying ? { ...transport, clockTicks: transport.clockTicks + 1 } : transport
  if (status === START) return { isPlaying: true, clockTicks: 0 }
  if (status === CONTINUE) return { ...transport, isPlaying: true }
  if (status === STOP) return { ...transport, isPlaying: false }
  if (status === SONG_POSITION_POINTER) return { ...transport, clockTicks: readSongPositionTicks(message) }
  return transport
}

export function readBarNumber(clockTicks: number, beatsPerBar = DEFAULT_BEATS_PER_BAR) {
  return Math.floor(clockTicks / (MIDI_CLOCKS_PER_QUARTER_NOTE * beatsPerBar)) + 1
}
