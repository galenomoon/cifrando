import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../../../database/cifrando-database'
import { importCifraClubSong } from '../../../services/cifra-club-api'
import { OfflineError } from '../../../services/offline-error'
import { AQUARELA_SONG } from '../../../test/mock-cifra-club'
import { resetDatabase } from '../../../test/reset-database'
import { SaveSearchResultButton } from './save-search-result-button'

vi.mock('../../../services/cifra-club-api', () => ({ importCifraClubSong: vi.fn() }))

const RESULT = { title: 'Aquarela', artist: 'Toquinho', artistSlug: 'toquinho', songSlug: 'aquarela', imageUrl: '' }

describe('Salvar resultado da busca', () => {
  beforeEach(async () => {
    await resetDatabase()
    vi.mocked(importCifraClubSong).mockReset()
  })

  it('mostra que já está salva', () => {
    render(<SaveSearchResultButton result={RESULT} isSaved />)
    expect(screen.getByText('Salva')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('importa do Cifra Club e guarda na biblioteca', async () => {
    let finishImport: (song: typeof AQUARELA_SONG) => void = () => undefined
    vi.mocked(importCifraClubSong).mockReturnValue(new Promise(resolve => (finishImport = resolve)))
    render(<SaveSearchResultButton result={RESULT} isSaved={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'Salvar Aquarela' }))
    expect(screen.getByRole('button', { name: 'Salvar Aquarela' })).toHaveTextContent('Salvando…')
    expect(importCifraClubSong).toHaveBeenCalledWith('https://www.cifraclub.com.br/toquinho/aquarela/')
    finishImport(AQUARELA_SONG)
    await expect.poll(() => database.songs.count()).toBe(1)
    expect(await database.songs.toArray()).toMatchObject([{ title: 'Aquarela', artist: 'Toquinho', originalKey: 'G' }])
    expect(await screen.findByRole('button', { name: 'Salvar Aquarela' })).toHaveTextContent('Salvar')
  })

  it('explica a falha e deixa tentar de novo', async () => {
    vi.mocked(importCifraClubSong).mockRejectedValueOnce(new OfflineError()).mockRejectedValueOnce(new Error('500')).mockResolvedValueOnce(AQUARELA_SONG)
    render(<SaveSearchResultButton result={RESULT} isSaved={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'Salvar Aquarela' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Sem conexão · tentar de novo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Não salvou · tentar de novo' }))
    await expect.poll(() => database.songs.count()).toBe(1)
  })

  it('volta ao normal quando a importação é cancelada', async () => {
    vi.mocked(importCifraClubSong).mockRejectedValue(new DOMException('cancelada', 'AbortError'))
    render(<SaveSearchResultButton result={RESULT} isSaved={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'Salvar Aquarela' }))
    expect(await screen.findByRole('button', { name: 'Salvar Aquarela' })).toHaveTextContent(/^Salvar$/)
  })
})
