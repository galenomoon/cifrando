import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { updatePreference } from '../../database/preferences-repository'
import { saveImportedSong } from '../../database/songs-repository'
import { createComposition, setSongPublic, updateSongDraft } from '../../database/studio-repository'
import { AQUARELA_SONG, AQUARELA_URL } from '../../test/mock-cifra-club'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

function readLibraryOrder() {
  return within(screen.getByRole('main'))
    .queryAllByRole('link')
    .filter(link => link.getAttribute('href')?.startsWith('/musica/'))
    .map(link => link.querySelector('.font-medium')?.textContent)
}

describe('Biblioteca', () => {
  beforeEach(resetDatabase)

  it('lista as músicas salvas com o tom em que você toca', async () => {
    const song = await saveImportedSong({ sourceUrl: AQUARELA_URL, title: 'Aquarela', artist: 'Toquinho', originalKey: 'G', content: AQUARELA_SONG.content })
    await updatePreference(song.id, { transposeOffset: 2 })
    renderAppAt('/')
    const links = await screen.findAllByRole('link', { name: /Aquarela/ })
    expect(links.length).toBeGreaterThan(0)
    expect(screen.getAllByText('A').length).toBeGreaterThan(0)
  })

  it('mostra estado vazio sem músicas', async () => {
    renderAppAt('/')
    expect(await screen.findByText('Biblioteca vazia')).toBeInTheDocument()
  })

  it('ordena de A a Z ou pelas modificadas, e lembra a escolha', async () => {
    for (const title of ['Zé do Caroço', 'água de beber', 'Garota de Ipanema']) {
      await saveImportedSong({ sourceUrl: `https://www.cifraclub.com.br/x/${title.length}/`, title, artist: 'Artista', originalKey: 'C', content: 'C\nletra' })
    }
    renderAppAt('/')
    await waitFor(() => expect(readLibraryOrder()).toEqual(['água de beber', 'Garota de Ipanema', 'Zé do Caroço']))
    expect(screen.getByText('3 músicas')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Modificadas' }))
    await waitFor(() => expect(readLibraryOrder()).toEqual(['Garota de Ipanema', 'água de beber', 'Zé do Caroço']))
    cleanup()
    renderAppAt('/')
    await waitFor(() => expect(readLibraryOrder()).toEqual(['Garota de Ipanema', 'água de beber', 'Zé do Caroço']))
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Modificadas' })).toHaveAttribute('aria-checked', 'true'))
  })

  it('filtra entre públicas e privadas e mostra o ícone na barra lateral', async () => {
    const tuaExcecao = await createComposition('GVLENO')
    await updateSongDraft(tuaExcecao.id, { title: 'Tua Exceção' })
    await setSongPublic(tuaExcecao.id, true)
    await saveImportedSong({ sourceUrl: AQUARELA_URL, title: 'Aquarela', artist: 'Toquinho', originalKey: 'G', content: AQUARELA_SONG.content })
    const router = renderAppAt('/')
    await waitFor(() => expect(readLibraryOrder()).toEqual(['Aquarela', 'Tua Exceção']))
    await userEvent.click(screen.getByRole('radio', { name: 'Públicas' }))
    await waitFor(() => expect(readLibraryOrder()).toEqual(['Tua Exceção']))
    expect(router.state.location.search).toBe('?visibilidade=public')
    await userEvent.click(screen.getByRole('radio', { name: 'Privadas' }))
    await waitFor(() => expect(readLibraryOrder()).toEqual(['Aquarela']))
    const sidebar = screen.getByRole('complementary', { name: 'Barra lateral' })
    expect(within(within(sidebar).getByRole('link', { name: /Tua Exceção/ })).getByRole('img', { name: 'Pública' })).toBeInTheDocument()
    expect(within(within(sidebar).getByRole('link', { name: /Aquarela/ })).getByRole('img', { name: 'Privada' })).toBeInTheDocument()
  })

  it('explica quando o filtro não tem nenhuma música', async () => {
    await saveImportedSong({ sourceUrl: AQUARELA_URL, title: 'Aquarela', artist: 'Toquinho', originalKey: 'G', content: AQUARELA_SONG.content })
    await saveImportedSong({ sourceUrl: 'https://www.cifraclub.com.br/x/y/', title: 'Outra', artist: 'X', originalKey: 'C', content: 'C' })
    renderAppAt('/?visibilidade=public')
    expect(await screen.findByText('Nenhuma música pública')).toBeInTheDocument()
  })
})
