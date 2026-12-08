import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveImportedSong } from '../../database/songs-repository'
import { AQUARELA_SONG, AQUARELA_URL, mockCifraClubOffline, mockCifraClubOnline } from '../../test/mock-cifra-club'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

describe('Busca universal', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('mostra resultados do Cifra Club e salva com um toque, sem abrir', async () => {
    mockCifraClubOnline()
    const router = renderAppAt('/buscar')
    await userEvent.type(screen.getByRole('searchbox'), 'aquarela')
    await userEvent.click(await screen.findByRole('button', { name: 'Salvar Aquarela' }))
    expect(await screen.findByText('Salva')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/buscar')
    expect(router.state.location.search).toBe('?q=aquarela')
  })

  it('acha na biblioteca pelo trecho da letra, sem rede', async () => {
    mockCifraClubOffline()
    await saveImportedSong({ sourceUrl: AQUARELA_URL, title: 'Aquarela', artist: 'Toquinho', originalKey: 'G', content: AQUARELA_SONG.content })
    renderAppAt('/buscar?q=folha')
    const librarySection = (await screen.findByRole('heading', { name: 'Na sua biblioteca' })).closest('section')!
    expect(await within(librarySection).findByRole('link', { name: /Aquarela/ })).toHaveAttribute('href', expect.stringMatching(/^\/musica\//))
    expect(await screen.findByText('Sem conexão. Sua biblioteca continua disponível acima.')).toBeInTheDocument()
  })

  it('não perde letras quando a pessoa digita rápido', async () => {
    mockCifraClubOnline()
    renderAppAt('/buscar')
    const searchbox = screen.getByRole('searchbox')
    await userEvent.type(searchbox, 'garota de ipanema', { delay: null })
    expect(searchbox).toHaveValue('garota de ipanema')
  })

  it('limpa a busca', async () => {
    mockCifraClubOnline()
    renderAppAt('/buscar?q=aquarela')
    await userEvent.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(screen.getByRole('searchbox')).toHaveFocus()
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'No Cifra Club' })).not.toBeInTheDocument())
  })
})
