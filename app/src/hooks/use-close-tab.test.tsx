import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { openTab } from '../stores/open-tabs-store'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'

describe('Fechar abas', () => {
  beforeEach(resetDatabase)

  it('fechar uma aba de fundo não sai da página atual', async () => {
    const { songs } = await seedShow()
    const router = renderAppAt(`/musica/${songs[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' }, { timeout: 5000 })
    await router.navigate(`/musica/${songs[1].id}`)
    await within(tabs).findByRole('link', { name: 'Segunda' })
    await userEvent.click(within(tabs).getByRole('button', { name: 'Fechar aba Primeira' }))
    expect(within(tabs).queryByRole('link', { name: 'Primeira' })).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/musica/${songs[1].id}`)
  })

  it('fechar a última aba volta para a biblioteca', async () => {
    const { songs } = await seedShow()
    const router = renderAppAt(`/musica/${songs[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' }, { timeout: 5000 })
    await userEvent.click(await within(tabs).findByRole('button', { name: 'Fechar aba Primeira' }))
    await expect.poll(() => router.state.location.pathname).toBe('/')
  })

  it('o atalho só fecha com Cmd/Ctrl+W puro e quando a página é uma aba', async () => {
    openTab({ key: 'outra', path: '/repertorios', title: 'Repertórios' })
    const router = renderAppAt('/ajustes')
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' }, { timeout: 5000 })
    for (const shortcut of [{ key: 'w' }, { key: 'w', ctrlKey: true, shiftKey: true }, { key: 'w', metaKey: true, altKey: true }, { key: 'q', ctrlKey: true }, { key: 'W', ctrlKey: true }]) {
      fireEvent.keyDown(window, shortcut)
    }
    expect(router.state.location.pathname).toBe('/ajustes')
    expect(within(tabs).getByRole('link', { name: 'Repertórios' })).toBeInTheDocument()
  })
})
