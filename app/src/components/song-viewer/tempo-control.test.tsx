import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readPreference, updatePreference } from '../../database/preferences-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedSong } from '../../test/seed-setlist'
import { openSongSettings } from '../../test/song-viewer-actions'

const scheduledClicks: { frequency: number; startsAt: number }[] = []
const closeAudioContext = vi.fn(() => Promise.resolve())
let audioCurrentTime = 0

class AudioParamStub {
  value = 0
  setValueAtTime() {}
  exponentialRampToValueAtTime() {}
}

class AudioContextStub {
  destination = {}
  get currentTime() {
    return audioCurrentTime
  }
  createGain() {
    return { gain: new AudioParamStub(), connect() {} }
  }
  createOscillator() {
    const frequency = new AudioParamStub()
    return {
      frequency,
      connect() {},
      start: (startsAt: number) => scheduledClicks.push({ frequency: frequency.value, startsAt }),
      stop() {},
    }
  }
  close = closeAudioContext
}

async function openTempoSettings(tempo?: number) {
  const song = await seedSong('Aquarela', 'G', 'G  C\nNuma folha qualquer')
  if (tempo) await updatePreference(song.id, { tempo })
  renderAppAt(`/musica/${song.id}`)
  await screen.findByRole('heading', { name: 'Aquarela' })
  return { song, settings: await openSongSettings() }
}

describe('Andamento e metrônomo', () => {
  beforeEach(async () => {
    await resetDatabase()
    scheduledClicks.length = 0
    audioCurrentTime = 0
    closeAudioContext.mockClear()
    vi.stubGlobal('AudioContext', AudioContextStub)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('sem andamento o metrônomo fica desligado, e o Tap mede e guarda o bpm na música', async () => {
    let tapTime = 0
    vi.spyOn(performance, 'now').mockImplementation(() => tapTime)
    const { song, settings } = await openTempoSettings()
    expect(settings.getByRole('group', { name: 'Andamento' })).toHaveTextContent('—')
    expect(settings.getByRole('button', { name: 'Tocar o metrônomo' })).toBeDisabled()
    expect(settings.getByRole('button', { name: 'Contar 4 tempos para começar' })).toBeDisabled()

    const tapButton = settings.getByRole('button', { name: 'Bater no ritmo para medir o andamento' })
    for (const time of [1000, 1500, 2000]) {
      tapTime = time
      fireEvent.click(tapButton)
    }

    await expect.poll(async () => (await readPreference(song.id)).tempo).toBe(120)
    await expect.poll(() => settings.getByRole('group', { name: 'Andamento' }).textContent).toContain('120')
  })

  it('os botões de mais e menos começam em 100 e ajustam de um em um', async () => {
    const { song, settings } = await openTempoSettings()
    await userEvent.click(settings.getByRole('button', { name: 'Andamento mais rápido' }))
    await expect.poll(async () => (await readPreference(song.id)).tempo).toBe(100)
    await userEvent.click(settings.getByRole('button', { name: 'Andamento mais lento' }))
    await expect.poll(async () => (await readPreference(song.id)).tempo).toBe(99)
  })

  it('toca o metrônomo acentuando o primeiro tempo e pisca a cada batida', async () => {
    const { settings } = await openTempoSettings(120)
    await userEvent.click(settings.getByRole('button', { name: 'Tocar o metrônomo' }))
    const stopButton = settings.getByRole('button', { name: 'Parar o metrônomo' })
    await expect.poll(() => stopButton.className).toContain('bg-accent')

    audioCurrentTime = 0.5
    await expect.poll(() => scheduledClicks.length).toBe(2)
    await expect.poll(() => stopButton.className).toContain('bg-text')
    expect(scheduledClicks[0].frequency).toBeGreaterThan(scheduledClicks[1].frequency)
    expect(scheduledClicks[1].startsAt).toBeCloseTo(0.55)

    await userEvent.click(stopButton)
    expect(closeAudioContext).toHaveBeenCalledTimes(1)
    expect(settings.getByRole('button', { name: 'Tocar o metrônomo' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('a contagem dá 4 batidas de baqueta e para sozinha', async () => {
    const { settings } = await openTempoSettings(120)
    await userEvent.click(settings.getByRole('button', { name: 'Contar 4 tempos para começar' }))
    expect(settings.getByRole('button', { name: 'Parar a contagem' })).toHaveAttribute('aria-pressed', 'true')
    audioCurrentTime = 2
    await expect.poll(() => settings.getByRole('button', { name: 'Contar 4 tempos para começar' }).getAttribute('aria-pressed')).toBe('false')
    expect(scheduledClicks).toHaveLength(4)
    expect(new Set(scheduledClicks.map(click => click.frequency)).size).toBe(1)
    expect(scheduledClicks[0].frequency).toBeGreaterThan(2000)
    expect(closeAudioContext).toHaveBeenCalledTimes(1)
  })

  it('o compasso vem em 4/4, fica salvo na música e muda a contagem e o acento', async () => {
    const { song, settings } = await openTempoSettings(120)
    const timeSignature = settings.getByRole('radiogroup', { name: 'Compasso' })
    expect(within(timeSignature).getByRole('radio', { name: '4/4' })).toHaveAttribute('aria-checked', 'true')

    await userEvent.click(within(timeSignature).getByRole('radio', { name: '3/4' }))
    await expect.poll(async () => (await readPreference(song.id)).beatsPerBar).toBe(3)
    await userEvent.click(await settings.findByRole('button', { name: 'Contar 3 tempos para começar' }))
    audioCurrentTime = 2
    await expect.poll(() => settings.getByRole('button', { name: 'Contar 3 tempos para começar' }).getAttribute('aria-pressed')).toBe('false')
    expect(scheduledClicks).toHaveLength(3)

    scheduledClicks.length = 0
    audioCurrentTime = 0
    await userEvent.click(settings.getByRole('button', { name: 'Tocar o metrônomo' }))
    audioCurrentTime = 1.6
    await expect.poll(() => scheduledClicks.length).toBeGreaterThanOrEqual(4)
    const [firstBeat, secondBeat, , nextBarFirstBeat] = scheduledClicks.map(click => click.frequency)
    expect(nextBarFirstBeat).toBe(firstBeat)
    expect(firstBeat).toBeGreaterThan(secondBeat)
  })

  it('o resumo dos ajustes mostra o compasso quando não é 4/4', async () => {
    const song = await seedSong('Valsa', 'G', 'G  C\nUm, dois, três')
    await updatePreference(song.id, { tempo: 90, beatsPerBar: 3 })
    renderAppAt(`/musica/${song.id}`)
    expect(await screen.findByRole('button', { name: 'Ajustes da cifra' })).toHaveTextContent('90 bpm · 3/4')
  })

  it('parar antes da primeira batida cancela a batida agendada', async () => {
    const { settings } = await openTempoSettings(120)
    fireEvent.click(settings.getByRole('button', { name: 'Tocar o metrônomo' }))
    fireEvent.click(settings.getByRole('button', { name: 'Parar o metrônomo' }))
    expect(closeAudioContext).toHaveBeenCalledTimes(1)
    await new Promise(resolve => setTimeout(resolve, 80))
    expect(settings.getByRole('button', { name: 'Tocar o metrônomo' }).className).not.toContain('bg-accent')
  })
})
