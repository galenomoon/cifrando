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

  it('explica quando o Cifra Club responde com erro', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }))
    renderAppAt('/cifra-club/toquinho/aquarela')
    expect(await screen.findByText('Não deu para abrir esta cifra')).toBeInTheDocument()
  })

  it('sair antes de a cifra chegar cancela o pedido sem mostrar erro', async () => {
    const fetchMock = vi.fn(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => init.signal?.addEventListener('abort', () => reject(new DOMException('cancelado', 'AbortError')))),
    )
    vi.stubGlobal('fetch', fetchMock)
    const router = renderAppAt('/cifra-club/toquinho/aquarela')
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    await router.navigate('/')
    await expect.poll(() => fetchMock.mock.calls.every(([, init]) => init.signal?.aborted)).toBe(true)
    expect(screen.queryByText('Não deu para abrir esta cifra')).not.toBeInTheDocument()
  })
})
