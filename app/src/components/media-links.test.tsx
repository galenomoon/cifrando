import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { database } from '../database/cifrando-database'
import { openSongMoreMenu } from '../test/song-viewer-actions'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'

const VIDEO_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
const TRACK_URL = 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC'

async function openMediaLinksDialog() {
  await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: 'Links para ouvir' }))
  return within(await screen.findByRole('dialog', { name: 'Links para ouvir' }))
}

describe('Links para ouvir', () => {
  beforeEach(resetDatabase)

  it('sem links a cifra não mostra nada de player', async () => {
    const song = await seedSong('Aquarela')
    renderAppAt(`/musica/${song.id}`)
    await screen.findByRole('heading', { name: 'Aquarela' })
    expect(screen.queryByRole('button', { name: 'Ouvir a música' })).not.toBeInTheDocument()
  })

  it('adiciona links pelo menu, explica o link que não serve e tira um link', async () => {
    const song = await seedSong('Aquarela')
    renderAppAt(`/musica/${song.id}`)
    const dialog = await openMediaLinksDialog()
    const field = dialog.getByRole('textbox', { name: 'Novo link' })
    await userEvent.type(field, 'https://vimeo.com/1')
    await userEvent.click(dialog.getByRole('button', { name: 'Adicionar' }))
    expect(dialog.getByRole('alert')).toHaveTextContent('Cole um link de vídeo do YouTube ou de música, álbum ou playlist do Spotify')
    await userEvent.clear(field)
    await userEvent.type(field, 'https://youtu.be/dQw4w9WgXcQ')
    await userEvent.click(dialog.getByRole('button', { name: 'Adicionar' }))
    await expect.poll(async () => (await database.songs.get(song.id))?.mediaLinks).toEqual([VIDEO_URL])
    expect(dialog.queryByRole('alert')).not.toBeInTheDocument()
    await userEvent.type(field, TRACK_URL)
    await userEvent.click(dialog.getByRole('button', { name: 'Adicionar' }))
    await expect.poll(async () => (await database.songs.get(song.id))?.mediaLinks).toEqual([VIDEO_URL, TRACK_URL])
    expect(await dialog.findByText('Spotify')).toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: `Tirar o link ${VIDEO_URL}` }))
    await expect.poll(async () => (await database.songs.get(song.id))?.mediaLinks).toEqual([TRACK_URL])
  })

  it('com o máximo de links não oferece adicionar mais', async () => {
    const song = await seedSong('Aquarela')
    await database.songs.update(song.id, { mediaLinks: ['a', 'b', 'c', 'd', 'e'].map(letter => `https://youtu.be/${letter.repeat(11)}`) })
    renderAppAt(`/musica/${song.id}`)
    const dialog = await openMediaLinksDialog()
    expect(dialog.getByText('Já tem 5 links, o máximo por música. Tire um para colocar outro.')).toBeInTheDocument()
    expect(dialog.queryByRole('textbox', { name: 'Novo link' })).not.toBeInTheDocument()
  })

  it('o fone abre um player por cima, troca entre os links e fecha sem mexer na cifra', async () => {
    const song = await seedSong('Aquarela')
    await database.songs.update(song.id, { mediaLinks: [VIDEO_URL, TRACK_URL, 'link quebrado'] })
    renderAppAt(`/musica/${song.id}`)
    const listenButton = await screen.findByRole('button', { name: 'Ouvir a música' })
    await userEvent.click(listenButton)
    const player = within(screen.getByRole('region', { name: 'Ouvir Aquarela' }))
    expect(listenButton).toHaveAttribute('aria-pressed', 'true')
    expect(player.getByTitle('YouTube: Aquarela')).toHaveAttribute('src', `${window.location.origin}/embed/youtube/dQw4w9WgXcQ`)
    expect(player.getByRole('link', { name: 'Abrir no YouTube' })).toHaveAttribute('href', VIDEO_URL)
    await userEvent.click(player.getByRole('button', { name: 'Spotify 2' }))
    expect(player.getByTitle('Spotify: Aquarela')).toHaveAttribute('src', 'https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC')
    await userEvent.click(player.getByRole('button', { name: 'Fechar o player' }))
    expect(screen.queryByRole('region', { name: 'Ouvir Aquarela' })).not.toBeInTheDocument()
    await userEvent.click(listenButton)
    await userEvent.click(listenButton)
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Ouvir Aquarela' })).not.toBeInTheDocument())
  })

  it('só com links quebrados o player não aparece', async () => {
    const song = await seedSong('Aquarela')
    await database.songs.update(song.id, { mediaLinks: ['link quebrado'] })
    renderAppAt(`/musica/${song.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Ouvir a música' }))
    expect(screen.queryByRole('region', { name: 'Ouvir Aquarela' })).not.toBeInTheDocument()
  })
})
