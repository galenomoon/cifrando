import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedShow } from '../../test/seed-setlist'
import { STAGE_CHROME_HIDE_DELAY_MILLISECONDS } from './_hooks/use-idle-reveal'

function tapStageCenter() {
  const stageArea = screen.getByRole('region', { name: 'Música atual' }).parentElement?.parentElement as HTMLElement
  fireEvent.pointerDown(stageArea, { clientX: 0, clientY: 0 })
  fireEvent.pointerUp(stageArea, { clientX: 0, clientY: 0 })
}

function readFooterRevealed() {
  return screen.getByTestId('stage-footer').dataset.revealed
}

describe('Rodapé do palco', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.useRealTimers())

  it('some depois de uns segundos, volta com um toque no meio e fica enquanto um painel está aberto', async () => {
    const { setlist } = await seedShow()
    vi.useFakeTimers({ shouldAdvanceTime: true })
    renderAppAt(`/palco/${setlist.id}/0`)
    await screen.findByRole('region', { name: 'Música atual' })
    expect(readFooterRevealed()).toBe('true')

    act(() => vi.advanceTimersByTime(STAGE_CHROME_HIDE_DELAY_MILLISECONDS))
    expect(readFooterRevealed()).toBe('false')

    act(tapStageCenter)
    expect(readFooterRevealed()).toBe('true')
    act(tapStageCenter)
    expect(readFooterRevealed()).toBe('false')
    act(tapStageCenter)

    fireEvent.click(screen.getByRole('button', { name: 'Lista do show' }))
    act(() => vi.advanceTimersByTime(STAGE_CHROME_HIDE_DELAY_MILLISECONDS * 2))
    expect(readFooterRevealed()).toBe('true')
  })
})
