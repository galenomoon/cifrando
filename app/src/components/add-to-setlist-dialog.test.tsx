import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { listSetlistItems, listSetlists } from '../database/setlists-repository'
import { openSongMoreMenu } from '../test/song-viewer-actions'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'

describe('Adicionar a um repertório', () => {
  beforeEach(resetDatabase)

  it('cria um repertório novo já com a música e abre ele', async () => {
    const song = await seedSong('Avulsa')
    const router = renderAppAt(`/musica/${song.id}`)
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: 'Adicionar a um repertório' }))
    const dialog = within(screen.getByRole('dialog', { name: 'Adicionar a um repertório' }))
    expect(dialog.getByText('Avulsa entra no fim da lista.')).toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'Novo repertório' }))
    expect(await screen.findByText('Repertório criado com Avulsa')).toBeInTheDocument()
    const [setlist] = await listSetlists()
    await waitFor(() => expect(router.state.location.pathname).toBe(`/repertorios/${setlist.id}`))
    expect((await listSetlistItems(setlist.id)).map(item => item.songId)).toEqual([song.id])
    expect(screen.queryByRole('dialog', { name: 'Adicionar a um repertório' })).not.toBeInTheDocument()
  })
})
