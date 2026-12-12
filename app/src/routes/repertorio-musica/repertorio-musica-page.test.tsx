import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { readPreference } from '../../database/preferences-repository'
import { listSetlistItems } from '../../database/setlists-repository'
import { openSongSettings } from '../../test/song-viewer-actions'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedShow } from '../../test/seed-setlist'

describe('Música dentro do repertório', () => {
  beforeEach(resetDatabase)

  it('navega para a próxima sem voltar para a lista', async () => {
    const { setlist } = await seedShow()
    const [firstItem] = await listSetlistItems(setlist.id)
    const router = renderAppAt(`/repertorios/${setlist.id}/musica/${firstItem.id}`)
    const navigation = await screen.findByRole('navigation', { name: 'Navegação no repertório' })
    expect(within(navigation).getByText(/1 de 3/)).toBeInTheDocument()
    await userEvent.click(within(navigation).getByRole('link', { name: 'Próxima: Segunda' }))
    expect(await screen.findByRole('heading', { name: 'Segunda' })).toBeInTheDocument()
    await userEvent.keyboard('{PageDown}')
    expect(await screen.findByRole('heading', { name: 'Terceira' })).toBeInTheDocument()
    await userEvent.keyboard('{PageUp}')
    expect(await screen.findByRole('heading', { name: 'Segunda' })).toBeInTheDocument()
    expect(router.state.location.pathname).toMatch(/^\/repertorios\//)
  })

  it('o tom muda só no show, não na música', async () => {
    const { setlist, songs } = await seedShow()
    const [firstItem] = await listSetlistItems(setlist.id)
    renderAppAt(`/repertorios/${setlist.id}/musica/${firstItem.id}`)
    const settings = await openSongSettings()
    const keyGroup = settings.getByRole('group', { name: 'Tom do show' })
    await userEvent.click(within(keyGroup).getByRole('button', { name: 'Meio tom acima' }))
    await expect.poll(async () => (await listSetlistItems(setlist.id))[0].transposeOverride).toBe(1)
    expect((await readPreference(songs[0].id)).transposeOffset).toBe(0)
  })

  it('abre o palco a partir desta música', async () => {
    const { setlist } = await seedShow()
    const items = await listSetlistItems(setlist.id)
    const router = renderAppAt(`/repertorios/${setlist.id}/musica/${items[3].id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Palco' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(`/palco/${setlist.id}/3`))
  })

  it('avisa quando a música saiu do repertório', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}/musica/sumiu`)
    expect(await screen.findByText('Música não encontrada neste repertório')).toBeInTheDocument()
  })
})
