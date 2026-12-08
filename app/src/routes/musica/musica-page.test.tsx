import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { readPreference } from '../../database/preferences-repository'
import { findSongById, saveImportedSong } from '../../database/songs-repository'
import { AQUARELA_SONG, AQUARELA_URL } from '../../test/mock-cifra-club'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

async function saveAquarela(content = AQUARELA_SONG.content) {
  return saveImportedSong({ sourceUrl: AQUARELA_URL, title: 'Aquarela', artist: 'Toquinho', originalKey: 'G', content })
}

function readSheet() {
  return screen.getByTestId('song-sheet')
}

describe('Viewer de música salva', () => {
  beforeEach(resetDatabase)

  it('transpõe os acordes e guarda o tom da música', async () => {
    const song = await saveAquarela()
    renderAppAt(`/musica/${song.id}`)
    await screen.findByRole('heading', { name: 'Aquarela' })
    await userEvent.click(screen.getAllByRole('button', { name: 'Meio tom acima' })[0])
    await userEvent.click(screen.getAllByRole('button', { name: 'Meio tom acima' })[0])
    expect(await within(readSheet()).findByRole('button', { name: 'Bm' })).toBeInTheDocument()
    expect(await readPreference(song.id)).toMatchObject({ transposeOffset: 2 })
  })

  it('com capo mostra as formas e explica o que soa', async () => {
    const song = await saveAquarela()
    renderAppAt(`/musica/${song.id}`)
    await screen.findByRole('heading', { name: 'Aquarela' })
    await userEvent.click(screen.getByRole('button', { name: 'Capo uma casa acima' }))
    await userEvent.click(screen.getByRole('button', { name: 'Capo uma casa acima' }))
    expect(await screen.findByText('Capo na 2ª casa: formas de F, soando em G.')).toBeInTheDocument()
    expect(within(readSheet()).getByRole('button', { name: 'Gm' })).toBeInTheDocument()
  })

  it('simplifica acordes', async () => {
    const song = await saveAquarela('Am7(9)  G/B\nletra')
    renderAppAt(`/musica/${song.id}`)
    await screen.findByRole('heading', { name: 'Aquarela' })
    await userEvent.click(screen.getByRole('button', { name: 'Simplificar' }))
    expect(await within(readSheet()).findByRole('button', { name: 'Am' })).toBeInTheDocument()
    expect(within(readSheet()).getByRole('button', { name: 'G' })).toBeInTheDocument()
  })

  it('guarda a escolha de duas colunas', async () => {
    const song = await saveAquarela()
    renderAppAt(`/musica/${song.id}`)
    await screen.findByRole('heading', { name: 'Aquarela' })
    await userEvent.click(screen.getByRole('radio', { name: '2 col' }))
    await expect.poll(() => screen.getByRole('radio', { name: '2 col' }).getAttribute('aria-checked')).toBe('true')
    await expect.poll(async () => (await readPreference(song.id)).columns).toBe('two')
  })

  it('mostra o diagrama ao tocar num acorde', async () => {
    const song = await saveAquarela()
    renderAppAt(`/musica/${song.id}`)
    await screen.findByRole('heading', { name: 'Aquarela' })
    await userEvent.click(within(readSheet()).getByRole('button', { name: 'Am' }))
    const dialog = screen.getByRole('dialog', { name: 'Acorde Am' })
    expect(within(dialog).getByRole('img', { name: 'Diagrama de Am no violão' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('remove da biblioteca depois de confirmar', async () => {
    const song = await saveAquarela()
    const router = renderAppAt(`/musica/${song.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Remover da biblioteca' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remover' }))
    await expect.poll(() => router.state.location.pathname).toBe('/')
    expect(await findSongById(song.id)).toBeUndefined()
  })

  it('avisa quando a música não existe', async () => {
    renderAppAt('/musica/nao-existe')
    expect(await screen.findByText('Música não encontrada')).toBeInTheDocument()
  })
})
