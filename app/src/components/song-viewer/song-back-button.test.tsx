import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { addSongToSetlist, createSetlist, listSetlistItems } from '../../database/setlists-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedSong } from '../../test/seed-setlist'

describe('Cifra aberta no celular', () => {
  beforeEach(resetDatabase)

  it('esconde as abas e o Voltar leva de volta à página de onde veio, que tem as abas', async () => {
    const song = await seedSong('Aquarela')
    const router = renderAppAt('/repertorios')
    expect(await screen.findByRole('navigation', { name: 'Abas' })).toBeInTheDocument()
    await act(() => router.navigate(`/musica/${song.id}`))
    await screen.findByRole('heading', { name: 'Aquarela' })
    expect(screen.queryByRole('navigation', { name: 'Abas' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/repertorios'))
    expect(await screen.findByRole('navigation', { name: 'Abas' })).toBeInTheDocument()
  })

  it('aberta direto pelo link, o Voltar vai para a biblioteca', async () => {
    const song = await seedSong('Aquarela')
    const router = renderAppAt(`/musica/${song.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Voltar' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  })

  it('aberta direto de um repertório, o Voltar vai para o repertório', async () => {
    const song = await seedSong('Aquarela')
    const setlist = await createSetlist('Bar do Zé')
    await addSongToSetlist(setlist.id, song.id)
    const [item] = await listSetlistItems(setlist.id)
    const router = renderAppAt(`/repertorios/${setlist.id}/musica/${item.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Voltar' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(`/repertorios/${setlist.id}`))
  })
})
