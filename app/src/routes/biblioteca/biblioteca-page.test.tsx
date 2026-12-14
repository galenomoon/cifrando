import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { saveImportedSong } from '../../database/songs-repository'
import { createComposition, setSongVisibility, updateSongDraft } from '../../database/studio-repository'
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

  it('lista as músicas com o ícone de pública ou privada no lugar do tom', async () => {
    const composition = await createComposition('GVLENO')
    await updateSongDraft(composition.id, { title: 'Tua Exceção' })
    await setSongVisibility(composition.id, 'public')
    await saveImportedSong({ sourceUrl: AQUARELA_URL, title: 'Aquarela', artist: 'Toquinho', originalKey: 'G', content: AQUARELA_SONG.content })
    renderAppAt('/')
    const main = screen.getByRole('main')
    const publicSong = await within(main).findByRole('link', { name: /Tua Exceção/ })
    expect(within(publicSong).getByRole('img', { name: 'Pública' })).toBeInTheDocument()
    const privateSong = within(main).getByRole('link', { name: /Aquarela/ })
    expect(within(privateSong).getByRole('img', { name: 'Privada' })).toBeInTheDocument()
    expect(within(privateSong).queryByText('G')).not.toBeInTheDocument()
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
    await setSongVisibility(tuaExcecao.id, 'public')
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
