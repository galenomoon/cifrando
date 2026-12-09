import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveImportedSong } from '../../database/songs-repository'
import { AQUARELA_SONG, AQUARELA_URL, mockCifraClubOffline, mockCifraClubOnline } from '../../test/mock-cifra-club'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

const TUA_EXCECAO_DO_GALENO = {
  id: 'do-galeno',
  title: 'Tua Exceção',
  artist: 'Galeno',
  originalKey: 'G',
  authorName: 'Galeno',
  authorUsername: 'galeno',
  authorAvatarUrl: '/api/public/users/galeno/avatar?v=7',
}

function respondWithJson(body: unknown) {
  return Promise.resolve({ ok: true, status: 200, json: async () => body })
}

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

  it('acha cifras públicas e pessoas na mesma busca', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.startsWith('/api/public/songs')) return respondWithJson({ songs: [TUA_EXCECAO_DO_GALENO] })
        if (url.startsWith('/api/public/users')) return respondWithJson({ users: [{ username: 'galeno', artistName: 'Galeno', publicSongCount: 3 }] })
        return respondWithJson({ docs: [] })
      }),
    )
    renderAppAt('/buscar?q=tua exceçsdao galeno')
    const publicSection = (await screen.findByRole('heading', { name: 'Cifras públicas' })).closest('section')!
    const publicSong = await within(publicSection).findByRole('link', { name: /Tua Exceção.*@galeno/ })
    expect(publicSong).toHaveAttribute('href', '/p/do-galeno')
    expect(within(publicSong).getByRole('img', { name: 'Galeno' })).toHaveAttribute('src', '/api/public/users/galeno/avatar?v=7')
    const peopleSection = screen.getByRole('heading', { name: 'Pessoas' }).closest('section')!
    expect(await within(peopleSection).findByRole('link', { name: /3 cifras públicas/ })).toHaveAttribute('href', '/u/galeno')
  })

  it('com @ busca só pessoas e cifras públicas', async () => {
    const fetchMock = mockCifraClubOnline()
    renderAppAt('/buscar?q=@galeno')
    expect(await screen.findByRole('heading', { name: 'Pessoas' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Na sua biblioteca' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'No Cifra Club' })).not.toBeInTheDocument()
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(fetchMock.mock.calls.some(([url]) => url.startsWith('/api/search/cifra-club'))).toBe(false)
  })

  it('mostra a foto do artista do Cifra Club e um ícone quando não tem foto', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.startsWith('/api/search/cifra-club')) {
          return respondWithJson({
            docs: [
              { txt: 'Aquarela', art: 'Toquinho', dns: 'toquinho', url: 'aquarela', imgm: 'https://akamai.sscdn.co/toquinho.jpg' },
              { txt: 'Sem Foto', art: 'Anônimo', dns: 'anonimo', url: 'sem-foto', imgm: '' },
            ],
          })
        }
        return respondWithJson({ songs: [], users: [] })
      }),
    )
    renderAppAt('/buscar?q=aquarela')
    expect(await screen.findByRole('img', { name: 'Toquinho' })).toHaveAttribute('src', 'https://akamai.sscdn.co/toquinho.jpg')
    expect(screen.queryByRole('img', { name: 'Anônimo' })).not.toBeInTheDocument()
    expect(screen.getByTitle('Anônimo').querySelector('svg')).toBeInTheDocument()
  })
})
