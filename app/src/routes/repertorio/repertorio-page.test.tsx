import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listSetlistItems, listSetlists } from '../../database/setlists-repository'
import { recordHistoryEntry } from '../../database/history-repository'
import { AQUARELA_URL, mockCifraClubOffline, mockCifraClubOnline } from '../../test/mock-cifra-club'
import { openSongMoreMenu } from '../../test/song-viewer-actions'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedShow, seedSong } from '../../test/seed-setlist'

describe('Repertório', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('cria um repertório novo e abre a montagem', async () => {
    const router = renderAppAt('/repertorios')
    await userEvent.click(await screen.findByRole('button', { name: 'Novo repertório' }))
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/repertorios\/.+/))
    expect(await screen.findByRole('textbox', { name: 'Nome do repertório' })).toHaveValue('Novo repertório')
  })

  it('mostra as músicas numeradas, a divisória e o tom de cada uma', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}`)
    const list = await screen.findByRole('list')
    expect(within(list).getByRole('link', { name: 'Primeira' })).toBeInTheDocument()
    expect(within(list).getByRole('textbox', { name: 'Nome da divisória' })).toHaveValue('Set 2')
    expect(within(list).getAllByRole('group', { name: 'Tom neste show' })).toHaveLength(3)
  })

  it('muda o tom só neste show', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}`)
    const [firstStepper] = await screen.findAllByRole('group', { name: 'Tom neste show' })
    await userEvent.click(within(firstStepper).getByRole('button', { name: 'Subir o tom neste show' }))
    await expect.poll(() => within(firstStepper).getByRole('status').textContent).toBe('Ab*')
    expect((await listSetlistItems(setlist.id))[0].transposeOverride).toBe(1)
  })

  it('adiciona divisória e tira itens', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Divisória' }))
    await expect.poll(async () => (await listSetlistItems(setlist.id)).at(-1)?.label).toBe('Set 3')
    expect(screen.queryByRole('button', { name: 'Tirar Primeira do repertório' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Organizar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Tirar Primeira do repertório' }))
    await expect.poll(async () => (await listSetlistItems(setlist.id)).length).toBe(4)
  })

  it('só reordena no modo Organizar, e Concluir volta ao normal', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/repertorios/${setlist.id}`)
    await screen.findByRole('link', { name: 'Primeira' })
    expect(screen.queryByRole('button', { name: 'Mover Primeira' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Organizar' }))
    expect(screen.queryByRole('link', { name: 'Primeira' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mover Primeira' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tirar Primeira do repertório' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Concluir' }))
    expect(await screen.findByRole('link', { name: 'Primeira' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mover Primeira' })).not.toBeInTheDocument()
  })

  it('adiciona pela busca no contexto do repertório', async () => {
    mockCifraClubOnline()
    const { setlist } = await seedShow()
    const router = renderAppAt(`/repertorios/${setlist.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Música' }))
    expect(router.state.location.search).toBe(`?repertorio=${setlist.id}`)
    expect(await screen.findByText(/cada toque entra no fim/)).toHaveTextContent('Adicionando a Bar do Zé')
    await userEvent.type(screen.getByRole('searchbox'), 'aquarela')
    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar Aquarela ao repertório' }))
    expect(await screen.findByText('Aquarela → Bar do Zé')).toBeInTheDocument()
    await expect.poll(async () => (await listSetlistItems(setlist.id)).length).toBe(5)
  })

  it('tocar numa música da biblioteca adiciona ao repertório em vez de abrir', async () => {
    const { setlist } = await seedShow()
    await seedSong('Quarta')
    const router = renderAppAt(`/buscar?repertorio=${setlist.id}`)
    await userEvent.type(await screen.findByRole('searchbox'), 'quarta')
    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar Quarta ao repertório' }))
    expect(await screen.findByText('Quarta → Bar do Zé')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/buscar')
    await expect.poll(async () => (await listSetlistItems(setlist.id)).length).toBe(5)
  })

  it('adiciona pelas abertas recentemente, da biblioteca e do Cifra Club', async () => {
    mockCifraClubOnline()
    const { setlist } = await seedShow()
    const fourth = await seedSong('Quarta')
    await recordHistoryEntry({ key: fourth.id, kind: 'song', path: `/musica/${fourth.id}`, sourceUrl: fourth.sourceUrl, title: 'Quarta', artist: 'Artista' })
    await recordHistoryEntry({ key: `cifra-club:${AQUARELA_URL}`, kind: 'cifra-club', path: '/cifra-club/toquinho/aquarela', sourceUrl: AQUARELA_URL, title: 'Aquarela', artist: 'Toquinho' })
    renderAppAt(`/buscar?repertorio=${setlist.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar Quarta ao repertório' }))
    expect(await screen.findByText('Quarta → Bar do Zé')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar Aquarela ao repertório' }))
    expect(await screen.findByText('Aquarela → Bar do Zé')).toBeInTheDocument()
    await expect.poll(async () => (await listSetlistItems(setlist.id)).length).toBe(6)
  })

  it('avisa quando está sem conexão para trazer do Cifra Club', async () => {
    mockCifraClubOffline()
    const { setlist } = await seedShow()
    await recordHistoryEntry({ key: `cifra-club:${AQUARELA_URL}`, kind: 'cifra-club', path: '/cifra-club/toquinho/aquarela', sourceUrl: AQUARELA_URL, title: 'Aquarela', artist: 'Toquinho' })
    renderAppAt(`/buscar?repertorio=${setlist.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar Aquarela ao repertório' }))
    expect(await screen.findByText('Sem conexão: não deu para trazer do Cifra Club')).toBeInTheDocument()
    expect(await listSetlistItems(setlist.id)).toHaveLength(4)
  })

  it('avisa quando o Cifra Club não responde', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => ({}) }))
    const { setlist } = await seedShow()
    await recordHistoryEntry({ key: `cifra-club:${AQUARELA_URL}`, kind: 'cifra-club', path: '/cifra-club/toquinho/aquarela', sourceUrl: AQUARELA_URL, title: 'Aquarela', artist: 'Toquinho' })
    renderAppAt(`/buscar?repertorio=${setlist.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar Aquarela ao repertório' }))
    expect(await screen.findByText('O Cifra Club não respondeu. Tente de novo.')).toBeInTheDocument()
    expect(await listSetlistItems(setlist.id)).toHaveLength(4)
  })

  it('fora do repertório, as abertas recentemente só abrem a música', async () => {
    const song = await seedSong('Quarta')
    await recordHistoryEntry({ key: song.id, kind: 'song', path: `/musica/${song.id}`, sourceUrl: song.sourceUrl, title: 'Quarta', artist: 'Artista' })
    renderAppAt('/buscar')
    const recent = await screen.findByRole('region', { name: 'Abertas recentemente' })
    expect(within(recent).getByRole('link', { name: /Quarta/ })).toHaveAttribute('href', `/musica/${song.id}`)
    expect(screen.queryByRole('button', { name: /Adicionar/ })).not.toBeInTheDocument()
  })

  it('duplica e apaga', async () => {
    const { setlist } = await seedShow()
    const router = renderAppAt(`/repertorios/${setlist.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Duplicar' }))
    await waitFor(() => expect(router.state.location.pathname).not.toBe(`/repertorios/${setlist.id}`))
    expect(await screen.findByDisplayValue('Bar do Zé (cópia)')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Apagar repertório' }))
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Apagar' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/repertorios'))
    expect((await listSetlists()).map(item => item.name)).toEqual(['Bar do Zé'])
  })

  it('adiciona pelo viewer de uma música', async () => {
    const { setlist } = await seedShow()
    const song = await seedSong('Avulsa')
    renderAppAt(`/musica/${song.id}`)
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: 'Adicionar a um repertório' }))
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Adicionar a um repertório' })).getByRole('button', { name: /Bar do Zé/ }))
    expect(await screen.findByText('Avulsa → Bar do Zé')).toBeInTheDocument()
    await expect.poll(async () => (await listSetlistItems(setlist.id)).some(item => item.songId === song.id)).toBe(true)
  })

  it('ao remover uma música da biblioteca avisa que ela sai do repertório', async () => {
    const { songs } = await seedShow()
    renderAppAt(`/musica/${songs[0].id}`)
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: 'Remover da biblioteca' }))
    expect(await screen.findByText('Remover da biblioteca? Ela também sai de 1 repertório.')).toBeInTheDocument()
  })
})
