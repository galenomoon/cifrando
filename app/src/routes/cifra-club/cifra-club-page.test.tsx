import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../../database/cifrando-database'
import { mockCifraClubOffline, mockCifraClubOnline } from '../../test/mock-cifra-club'
import { openSongSettings } from '../../test/song-viewer-actions'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

describe('Prévia do Cifra Club', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('abre a cifra sem salvar nada no aparelho', async () => {
    mockCifraClubOnline()
    renderAppAt('/cifra-club/toquinho/aquarela')
    expect(await screen.findByRole('heading', { name: 'Aquarela' })).toBeInTheDocument()
    expect(screen.getByText('Numa folha qualquer')).toBeInTheDocument()
    expect(await database.songs.count()).toBe(0)
  })

  it('salva e passa a abrir a música da biblioteca com o tom escolhido na prévia', async () => {
    mockCifraClubOnline()
    const router = renderAppAt('/cifra-club/toquinho/aquarela')
    const settings = await openSongSettings()
    await userEvent.click(settings.getByRole('button', { name: 'Meio tom acima' }))
    await userEvent.click(settings.getByRole('button', { name: 'Meio tom acima' }))
    await userEvent.keyboard('{Escape}')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/musica\//))
    const savedSettings = await openSongSettings()
    expect(savedSettings.getByText('A', { selector: 'output' })).toBeInTheDocument()
  })

  it('explica quando está offline', async () => {
    mockCifraClubOffline()
    renderAppAt('/cifra-club/toquinho/aquarela')
    expect(await screen.findByText('Sem conexão')).toBeInTheDocument()
  })
})
