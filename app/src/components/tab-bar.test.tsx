import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { listSetlistItems } from '../database/setlists-repository'
import { openSongMoreMenu } from '../test/song-viewer-actions'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'

describe('Abas', () => {
  it('navegar dentro do show reaproveita a mesma aba', async () => {
    await resetDatabase()
    const { setlist } = await seedShow()
    const items = await listSetlistItems(setlist.id)
    const router = renderAppAt(`/repertorios/${setlist.id}/musica/${items[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' })
    await within(tabs).findByRole('link', { name: 'Primeira · Bar do Zé' })
    await router.navigate(`/repertorios/${setlist.id}/musica/${items[1].id}`)
    await within(tabs).findByRole('link', { name: 'Segunda · Bar do Zé' })
    expect(within(tabs).getAllByRole('link')).toHaveLength(1)
  })

  it('remover a música fecha a aba dela', async () => {
    await resetDatabase()
    const { songs } = await seedShow()
    renderAppAt(`/musica/${songs[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' })
    await within(tabs).findByRole('link', { name: 'Primeira' })
    const menu = await openSongMoreMenu()
    await userEvent.click(menu.getByRole('menuitem', { name: 'Remover da biblioteca' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Remover' }))
    await expect.poll(() => screen.queryByRole('navigation', { name: 'Abas abertas' })).toBeNull()
  })

  beforeEach(resetDatabase)

  it('cada música aberta vira uma aba e fechar a ativa leva à vizinha', async () => {
    const { setlist, songs } = await seedShow()
    const router = renderAppAt(`/musica/${songs[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' })
    expect(await within(tabs).findByRole('link', { name: 'Primeira' })).toHaveAttribute('aria-current', 'page')
    await router.navigate(`/repertorios/${setlist.id}`)
    expect(await within(tabs).findByRole('link', { name: 'Bar do Zé' })).toHaveAttribute('aria-current', 'page')
    await userEvent.click(within(tabs).getByRole('button', { name: 'Fechar aba Bar do Zé' }))
    await expect.poll(() => router.state.location.pathname).toBe(`/musica/${songs[0].id}`)
    expect(within(tabs).queryByRole('link', { name: 'Bar do Zé' })).not.toBeInTheDocument()
  })

  it('Cmd/Ctrl+W fecha a aba ativa e leva à vizinha', async () => {
    const { songs } = await seedShow()
    const router = renderAppAt(`/musica/${songs[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' })
    await router.navigate(`/musica/${songs[1].id}`)
    expect(await within(tabs).findByRole('link', { name: 'Segunda' })).toHaveAttribute('aria-current', 'page')
    await userEvent.keyboard('{Control>}w{/Control}')
    await expect.poll(() => router.state.location.pathname).toBe(`/musica/${songs[0].id}`)
    expect(within(tabs).queryByRole('link', { name: 'Segunda' })).not.toBeInTheDocument()
    await userEvent.keyboard('{Meta>}w{/Meta}')
    await expect.poll(() => router.state.location.pathname).toBe('/')
  })

  it('abrir a mesma música de novo não duplica a aba', async () => {
    const { songs } = await seedShow()
    const router = renderAppAt(`/musica/${songs[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' })
    await router.navigate('/')
    await router.navigate(`/musica/${songs[0].id}`)
    expect(await within(tabs).findAllByRole('link', { name: 'Primeira' })).toHaveLength(1)
  })
})
