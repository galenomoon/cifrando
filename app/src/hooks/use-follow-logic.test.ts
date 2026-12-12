import { act, renderHook } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { readFollowLogic, toggleFollowLogic } from '../stores/follow-logic-store'
import { receiveMidiSyncMessage } from '../stores/midi-sync-store'
import { useFollowLogic } from './use-follow-logic'

const START = [0xfa]
const STOP = [0xfc]

function sendMidi(message: number[]) {
  act(() => receiveMidiSyncMessage(message))
}

describe('acompanhar o Logic', () => {
  beforeAll(() => {
    if (!readFollowLogic()) toggleFollowLogic()
  })

  afterAll(() => {
    if (readFollowLogic()) toggleFollowLogic()
  })

  it('antes do primeiro compasso marcado, nenhuma seção fica acesa', () => {
    sendMidi(STOP)
    const setAutoScroll = vi.fn()
    const { result } = renderHook(() => useFollowLogic('[Refrão] @9\nAm  F\nlá lá lá', setAutoScroll))
    expect(result.current).toBeNull()
    expect(setAutoScroll).not.toHaveBeenCalled()
  })

  it('sem compassos marcados, a rolagem segue o play e o stop do Logic', () => {
    const setAutoScroll = vi.fn()
    renderHook(() => useFollowLogic('C  G\nletra', setAutoScroll))
    sendMidi(START)
    expect(setAutoScroll).toHaveBeenLastCalledWith(true)
    sendMidi(STOP)
    expect(setAutoScroll).toHaveBeenLastCalledWith(false)
  })
})
