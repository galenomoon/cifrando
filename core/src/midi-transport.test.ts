import { describe, expect, it } from 'vitest'
import { STOPPED_MIDI_TRANSPORT, applyMidiMessage, readBarNumber } from './midi-transport'

function applyAll(messages: number[][]) {
  return messages.reduce(applyMidiMessage, STOPPED_MIDI_TRANSPORT)
}

const CLOCK = [0xf8]

describe('applyMidiMessage', () => {
  it('Start toca do começo e o clock avança só tocando', () => {
    expect(applyAll([CLOCK, [0xfa], CLOCK, CLOCK])).toEqual({ isPlaying: true, clockTicks: 2 })
  })

  it('Stop para e mantém a posição, Continue segue dali', () => {
    expect(applyAll([[0xfa], CLOCK, [0xfc], CLOCK])).toEqual({ isPlaying: false, clockTicks: 1 })
    expect(applyAll([[0xfa], CLOCK, [0xfc], [0xfb], CLOCK])).toEqual({ isPlaying: true, clockTicks: 2 })
  })

  it('Song Position Pointer posiciona em semicolcheias de 14 bits', () => {
    expect(applyAll([[0xf2, 0x00, 0x01]]).clockTicks).toBe(128 * 6)
    expect(applyAll([[0xf2, 0x05]]).clockTicks).toBe(30)
    expect(applyAll([[0xf2]]).clockTicks).toBe(0)
  })

  it('ignora outras mensagens', () => {
    expect(applyAll([[0x90, 60, 100]])).toBe(STOPPED_MIDI_TRANSPORT)
  })
})

describe('readBarNumber', () => {
  it('conta compassos a partir de 1, em 4/4 por padrão', () => {
    expect(readBarNumber(0)).toBe(1)
    expect(readBarNumber(95)).toBe(1)
    expect(readBarNumber(96)).toBe(2)
    expect(readBarNumber(32 * 96)).toBe(33)
  })

  it('aceita outros tempos por compasso', () => {
    expect(readBarNumber(72, 3)).toBe(2)
  })
})
