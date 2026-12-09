import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../../database/cifrando-database'
import { mockCifraClubOnline } from '../../test/mock-cifra-club'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedSong } from '../../test/seed-setlist'

describe('Histórico', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('guarda as cifras abertas, da biblioteca e do Cifra Club, da mais recente para a mais antiga', async () => {
    const song = await seedSong('Primeira')
    mockCifraClubOnline()
    const router = renderAppAt(`/musica/${song.id}`)
    await screen.findByRole('heading', { name: 'Primeira' })
    await router.navigate('/cifra-club/toquinho/aquarela')
    await screen.findByRole('heading', { name: 'Aquarela' })
    await expect.poll(() => database.history.count()).toBe(2)
    await router.navigate('/historico')
    const today = await screen.findByRole('region', { name: 'Hoje' })
    const rows = await within(today).findAllByRole('link')
    expect(rows.map(row => row.textContent)).toEqual([expect.stringContaining('Aquarela'), expect.stringContaining('Primeira')])
    expect(within(today).getByText(/Cifra Club · não salva/)).toBeInTheDocument()
  })

  it('limpar apaga o histórico', async () => {
    const song = await seedSong('Primeira')
    const router = renderAppAt(`/musica/${song.id}`)
    await screen.findByRole('heading', { name: 'Primeira' })
    await expect.poll(() => database.history.count()).toBe(1)
    await router.navigate('/historico')
    await userEvent.click(await screen.findByRole('button', { name: 'Limpar' }))
    expect(await screen.findByText('Nada aberto ainda')).toBeInTheDocument()
  })
})
