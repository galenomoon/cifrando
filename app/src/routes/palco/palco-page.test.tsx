import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { listSetlistItems } from '../../database/setlists-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedShow } from '../../test/seed-setlist'

function readCurrentSlide() {
  return screen.getByRole('region', { name: 'Música atual' })
}

describe('Modo Palco', () => {
  beforeEach(resetDatabase)

  it('passa de música pelo teclado e mostra o que vem depois', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/0`)
    expect(await within(await screen.findByRole('region', { name: 'Música atual' })).findByText('Primeira')).toBeInTheDocument()
    expect(screen.getByTestId('stage-upcoming')).toHaveTextContent('Próxima: Segunda (Am)')
    await userEvent.keyboard('{ArrowRight}')
    expect(await within(readCurrentSlide()).findByText('Segunda')).toBeInTheDocument()
    expect(screen.getByTestId('stage-upcoming')).toHaveTextContent('Set 2 · depois: Terceira')
    await userEvent.keyboard('{PageDown}')
    expect(await within(readCurrentSlide()).findByText('Set 2')).toBeInTheDocument()
    await userEvent.keyboard('{PageUp}')
    expect(await within(readCurrentSlide()).findByText('Segunda')).toBeInTheDocument()
  })

  it('dois toques rápidos no pedal avançam duas posições', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/0`)
    await screen.findByRole('region', { name: 'Música atual' })
    await userEvent.keyboard('{ArrowRight}{ArrowRight}', { delay: null })
    expect(await within(readCurrentSlide()).findByText('Set 2')).toBeInTheDocument()
  })

  it('já deixa a próxima música montada', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/0`)
    await screen.findByRole('region', { name: 'Música atual' })
    expect(screen.getByText('segunda letra')).toBeInTheDocument()
  })

  it('pula para qualquer música pela lista do show', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/0`)
    await userEvent.click(await screen.findByRole('button', { name: 'Lista do show' }))
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Lista do show' })).getByRole('button', { name: /Terceira/ }))
    expect(await within(readCurrentSlide()).findByText('Terceira')).toBeInTheDocument()
    expect(screen.getByTestId('stage-upcoming')).toHaveTextContent('Fim do repertório')
  })

  it('muda o tom do show pelos ajustes', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/0`)
    await userEvent.click(await screen.findByRole('button', { name: 'Ajustes do palco' }))
    await userEvent.click(screen.getByRole('button', { name: 'Subir o tom neste show' }))
    await expect.poll(async () => (await listSetlistItems(setlist.id))[0].transposeOverride).toBe(1)
    expect((await within(readCurrentSlide()).findAllByText('Ab')).length).toBeGreaterThan(0)
  })

  it('sai do palco com Esc', async () => {
    const { setlist } = await seedShow()
    const router = renderAppAt(`/palco/${setlist.id}/0`)
    await screen.findByRole('region', { name: 'Música atual' })
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => router.state.location.pathname).toBe(`/repertorios/${setlist.id}`)
  })
})
