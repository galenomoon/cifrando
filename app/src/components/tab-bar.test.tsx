import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../database/cifrando-database'
import { saveSession } from '../database/meta-repository'
import { createComposition } from '../database/studio-repository'
import { openTab } from '../stores/open-tabs-store'
import { listSetlistItems } from '../database/setlists-repository'
import { openSongMoreMenu } from '../test/song-viewer-actions'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'

async function expectActiveTab(tabs: HTMLElement, path: string) {
  await waitFor(() => expect(within(tabs).getByRole('link', { name: path })).toHaveAttribute('aria-current', 'page'))
}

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
    await expect.poll(() => within(tabs).queryByRole('link')).toBeNull()
  })

  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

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

  it('Cmd+Shift+T reabre a última aba fechada', async () => {
    const { songs } = await seedShow()
    const router = renderAppAt(`/musica/${songs[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' }, { timeout: 5000 })
    await within(tabs).findByRole('link', { name: 'Primeira' }, { timeout: 5000 })
    await userEvent.keyboard('{Meta>}w{/Meta}')
    await expect.poll(() => router.state.location.pathname, { timeout: 5000 }).toBe('/')
    await userEvent.keyboard('{Meta>}{Shift>}T{/Shift}{/Meta}')
    await expect.poll(() => router.state.location.pathname, { timeout: 5000 }).toBe(`/musica/${songs[0].id}`)
    expect(await within(tabs).findByRole('link', { name: 'Primeira' }, { timeout: 5000 })).toHaveAttribute('aria-current', 'page')
    await userEvent.keyboard('{Meta>}{Shift>}T{/Shift}{/Meta}')
    expect(router.state.location.pathname).toBe(`/musica/${songs[0].id}`)
  })

  it('Cmd+número, Ctrl+Tab e Cmd+Alt+setas trocam de aba', async () => {
    const router = renderAppAt('/')
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' }, { timeout: 5000 })
    await userEvent.keyboard('{Control>}{Tab}{/Control}')
    expect(router.state.location.pathname).toBe('/')
    for (const path of ['/historico', '/ajustes', '/repertorios']) openTab({ key: path, path, title: path })
    await userEvent.keyboard('{Meta>}1{/Meta}')
    await expectActiveTab(tabs, '/historico')
    await userEvent.keyboard('{Meta>}9{/Meta}')
    await expectActiveTab(tabs, '/repertorios')
    await userEvent.keyboard('{Control>}{Tab}{/Control}')
    await expectActiveTab(tabs, '/historico')
    await userEvent.keyboard('{Meta>}{Alt>}{ArrowRight}{/Alt}{/Meta}')
    await expectActiveTab(tabs, '/ajustes')
    await userEvent.keyboard('{Meta>}5{/Meta}')
    expect(router.state.location.pathname).toBe('/ajustes')
    await router.navigate('/')
    await waitFor(() => expect(within(tabs).queryByRole('link', { current: 'page' })).toBeNull())
    await userEvent.keyboard('{Control>}{Shift>}{Tab}{/Shift}{/Control}')
    await expectActiveTab(tabs, '/repertorios')
  })

  it('o + e o Cmd+T criam uma cifra nova numa aba', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await saveSession({ token: 't', user: { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' } })
    const router = renderAppAt('/')
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' }, { timeout: 5000 })
    await userEvent.click(within(tabs).getByRole('button', { name: 'Nova cifra' }))
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/musica\//))
    const firstPath = router.state.location.pathname
    expect(await within(tabs).findByRole('link', { name: 'Sem título' }, { timeout: 5000 })).toHaveAttribute('aria-current', 'page')
    await userEvent.keyboard('{Meta>}t{/Meta}')
    await waitFor(() => expect(router.state.location.pathname).not.toBe(firstPath))
    expect(router.state.location.pathname).toMatch(/^\/musica\//)
    await waitFor(() => expect(within(tabs).getAllByRole('link', { name: 'Sem título' })).toHaveLength(2))
    await screen.findByRole('textbox', { name: 'Texto da cifra' })
  })

  it('o clique do meio fecha a aba e arrastar não aciona o botão de fechar', async () => {
    const { songs } = await seedShow()
    const router = renderAppAt(`/musica/${songs[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' }, { timeout: 5000 })
    await router.navigate(`/musica/${songs[1].id}`)
    await within(tabs).findByRole('link', { name: 'Segunda' }, { timeout: 5000 })
    const firstTab = within(tabs).getByRole('link', { name: 'Primeira' })
    fireEvent.pointerDown(within(tabs).getByRole('button', { name: 'Fechar aba Primeira' }))
    fireEvent(firstTab, new MouseEvent('auxclick', { bubbles: true, button: 2 }))
    expect(within(tabs).getByRole('link', { name: 'Primeira' })).toBeInTheDocument()
    fireEvent(firstTab, new MouseEvent('auxclick', { bubbles: true, button: 1 }))
    expect(within(tabs).queryByRole('link', { name: 'Primeira' })).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/musica/${songs[1].id}`)
  })

  it('arrastar uma aba destaca ela até soltar', async () => {
    openTab({ key: '/buscar', path: '/buscar', title: 'Buscar' })
    renderAppAt('/')
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' }, { timeout: 5000 })
    const draggedTab = within(tabs).getByRole('link', { name: 'Buscar' }).parentElement as HTMLElement
    fireEvent.pointerDown(draggedTab, { button: 0, isPrimary: true, clientX: 0, clientY: 0 })
    fireEvent.pointerMove(document, { clientX: 40, clientY: 0 })
    await waitFor(() => expect(draggedTab).toHaveClass('shadow-md'))
    fireEvent.pointerUp(document, { clientX: 40, clientY: 0 })
    await waitFor(() => expect(draggedTab).not.toHaveClass('shadow-md'))
    await new Promise(resolve => setTimeout(resolve, 100))
  })

  it('nova cifra abre na hora mesmo estando editando outra', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await saveSession({ token: 't', user: { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' } })
    const composition = await createComposition('Ana Lima')
    await database.songs.update(composition.id, { title: 'Primeira' })
    const songs = [composition]
    const router = renderAppAt(`/musica/${songs[0].id}?editar`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' }, { timeout: 5000 })
    expect(await screen.findByRole('textbox', { name: 'Título' })).toHaveValue('Primeira')
    await userEvent.click(within(tabs).getByRole('button', { name: 'Nova cifra' }))
    await waitFor(() => expect(router.state.location.pathname).not.toBe(`/musica/${songs[0].id}`))
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Título' })).toHaveValue('Sem título'))
    expect(await within(tabs).findByRole('link', { name: 'Sem título' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('textbox', { name: 'Texto da cifra' })).toHaveTextContent('[Verso]')
  })

  it('fechar a aba ativa do meio vai para a próxima e mostra a cifra dela', async () => {
    const { songs } = await seedShow()
    const router = renderAppAt(`/musica/${songs[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' })
    await within(tabs).findByRole('link', { name: 'Primeira' })
    await router.navigate(`/musica/${songs[1].id}`)
    await within(tabs).findByRole('link', { name: 'Segunda' })
    await router.navigate(`/musica/${songs[2].id}`)
    await within(tabs).findByRole('link', { name: 'Terceira' })
    await userEvent.click(within(tabs).getByRole('link', { name: 'Segunda' }))
    await expectActiveTab(tabs, 'Segunda')
    await userEvent.keyboard('{Meta>}w{/Meta}')
    await expectActiveTab(tabs, 'Terceira')
    expect(await screen.findByRole('heading', { name: 'Terceira' })).toBeInTheDocument()
  })

  it('toda página de cifra tem a aba dela ativa; cifra que não existe não abre aba', async () => {
    const { setlist, songs } = await seedShow()
    const router = renderAppAt(`/musica/${songs[0].id}?editar`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' })
    await expectActiveTab(tabs, 'Primeira')
    await router.navigate(`/repertorios/${setlist.id}`)
    await expectActiveTab(tabs, 'Bar do Zé')
    await router.navigate(`/repertorios/${setlist.id}/musica/nao-existe`)
    await router.navigate('/musica/nao-existe')
    await router.navigate('/estudio/nao-existe')
    await router.navigate('/repertorios/nao-existe')
    expect(await screen.findByText('Repertório não encontrado')).toBeInTheDocument()
    expect(within(tabs).queryByRole('link', { current: 'page' })).toBeNull()
    expect(within(tabs).getAllByRole('link').map(link => link.textContent)).toEqual(['Primeira', 'Bar do Zé'])
  })

  it('Cmd+Shift+T reabre as cifras fechadas, da última para a primeira, indo até cada uma', async () => {
    const { songs } = await seedShow()
    const router = renderAppAt(`/musica/${songs[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' })
    await within(tabs).findByRole('link', { name: 'Primeira' })
    await router.navigate(`/musica/${songs[1].id}`)
    await within(tabs).findByRole('link', { name: 'Segunda' })
    await userEvent.click(within(tabs).getByRole('button', { name: 'Fechar aba Primeira' }))
    await userEvent.keyboard('{Meta>}w{/Meta}')
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    await userEvent.keyboard('{Meta>}{Shift>}T{/Shift}{/Meta}')
    await expectActiveTab(tabs, 'Segunda')
    expect(await screen.findByRole('heading', { name: 'Segunda' })).toBeInTheDocument()
    await userEvent.keyboard('{Meta>}{Shift>}T{/Shift}{/Meta}')
    await expectActiveTab(tabs, 'Primeira')
    expect(await screen.findByRole('heading', { name: 'Primeira' })).toBeInTheDocument()
    expect(within(tabs).getAllByRole('link').map(link => link.textContent)).toEqual(['Primeira', 'Segunda'])
  })
})
