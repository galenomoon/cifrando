import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { receiveMidiSyncMessage } from '../../stores/midi-sync-store'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedSong } from '../../test/seed-setlist'

const STOP = [0xfc]
const CONTINUE = [0xfb]
const START = [0xfa]

function sendMidi(...messages: number[][]) {
  act(() => messages.forEach(receiveMidiSyncMessage))
}

function moveLogicToBar(bar: number) {
  const sixteenthNotes = (bar - 1) * 16
  sendMidi([0xf2, sixteenthNotes & 0x7f, sixteenthNotes >> 7])
}

function readSectionBlock(name: string) {
  return within(screen.getByTestId('song-sheet')).getByText(name).closest('[id]')
}

describe('Seguir o Logic (app de Mac)', () => {
  beforeEach(async () => {
    Object.assign(window, { __TAURI_INTERNALS__: {} })
    sendMidi(STOP)
    moveLogicToBar(1)
    await resetDatabase()
  })
  afterEach(() => {
    Reflect.deleteProperty(window, '__TAURI_INTERNALS__')
    vi.restoreAllMocks()
  })

  it('acende a seção do compasso em que o Logic está', async () => {
    const song = await seedSong('Aquarela', 'G', '[Intro] @1\nC  G\n\n[Refrão] @9\nAm  F\nlá lá lá')
    renderAppAt(`/musica/${song.id}`)
    expect(await screen.findByText('c. 9')).toBeInTheDocument()
    expect(readSectionBlock('Intro')).toHaveAttribute('aria-current', 'step')
    moveLogicToBar(12)
    sendMidi(CONTINUE)
    expect(readSectionBlock('Refrão')).toHaveAttribute('aria-current', 'step')
    expect(readSectionBlock('Intro')).not.toHaveAttribute('aria-current')
    expect(screen.getByText('Logic · compasso 12')).toBeInTheDocument()
  })

  it('desligado, não acompanha', async () => {
    const song = await seedSong('Aquarela', 'G', '[Intro] @1\nC  G')
    renderAppAt(`/musica/${song.id}`)
    const followChip = await screen.findByRole('button', { name: 'Seguir Logic' })
    await userEvent.click(followChip)
    expect(followChip).toHaveAttribute('aria-pressed', 'false')
    expect(readSectionBlock('Intro')).not.toHaveAttribute('aria-current')
    await userEvent.click(followChip)
    expect(readSectionBlock('Intro')).toHaveAttribute('aria-current', 'step')
  })

  it('sem compassos marcados, a rolagem liga com o play e para com o stop', async () => {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(10_000)
    const song = await seedSong('Aquarela', 'G', 'C  G\nletra')
    renderAppAt(`/musica/${song.id}`)
    const scrollChip = await screen.findByRole('button', { name: 'Rolagem' })
    sendMidi(START)
    await waitFor(() => expect(scrollChip).toHaveAttribute('aria-pressed', 'true'))
    sendMidi(STOP)
    await waitFor(() => expect(scrollChip).toHaveAttribute('aria-pressed', 'false'))
  })
})
