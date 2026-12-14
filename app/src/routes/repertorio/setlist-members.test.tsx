import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../../database/cifrando-database'
import { saveSession } from '../../database/meta-repository'
import { createSetlist } from '../../database/setlists-repository'
import { ANA_SESSION, seedSharedSetlist } from '../../test/seed-shared-setlist'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

vi.mock('../../sync/sync-scheduler', () => ({ requestSync: vi.fn() }))

type StubbedResponse = { status?: number; body: unknown }

const EMPTY_SYNC = { cursor: 1, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], setlistSongs: [], deletions: [] } }
const CAIO = { userId: 'caio', username: 'caio', artistName: 'Caio Prado', role: 'viewer' as const }

function stubSharingServer(routes: Record<string, () => StubbedResponse>) {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    const route = Object.keys(routes).find(path => `${init?.method ?? 'GET'} ${url}`.includes(path))
    const { status = 200, body } = route ? routes[route]() : { body: EMPTY_SYNC }
    return Promise.resolve({ ok: status < 400, status, json: async () => body })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function stubClipboard(clipboard: unknown) {
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true })
}

async function openMembersDialog(buttonName: RegExp, dialogName: string) {
  await userEvent.click(await screen.findByRole('button', { name: buttonName }))
  return within(await screen.findByRole('dialog', { name: dialogName }))
}

describe('Pessoas no repertório', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('o dono de um repertório só dele convida pelo link e desativa os antigos', async () => {
    const fetchMock = stubSharingServer({ 'POST /api/setlists/': () => ({ body: { token: 'abc123' } }), 'DELETE /api/setlists/': () => ({ body: {} }) })
    await saveSession(ANA_SESSION)
    const setlist = await createSetlist('Ensaio')
    renderAppAt(`/repertorios/${setlist.id}`)
    const dialog = await openMembersDialog(/Convidar/, 'Tocar junto: Ensaio')
    expect(dialog.queryByRole('list', { name: 'Pessoas no repertório' })).not.toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'Desativar links' }))
    expect(await screen.findByText('Links antigos desativados')).toBeInTheDocument()
    await userEvent.click(within(dialog.getByRole('radiogroup', { name: 'Nível de quem entrar pelo link' })).getByRole('radio', { name: 'Só lê' }))
    const writeText = vi.fn().mockRejectedValue(new Error('sem permissão'))
    stubClipboard({ writeText })
    fireEvent.click(dialog.getByRole('button', { name: 'Copiar link' }))
    expect(await screen.findByText('Link copiado · quem entrar só lê')).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/convite/abc123`)
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining(`/api/setlists/${setlist.id}/invites`), expect.objectContaining({ body: JSON.stringify({ role: 'viewer' }) }))
  })

  it('o dono copia e desativa o link do modo letra', async () => {
    const fetchMock = stubSharingServer({ 'POST /api/setlists/': () => ({ body: { token: 'plateia1' } }), 'DELETE /api/setlists/': () => ({ status: 204, body: {} }) })
    await saveSession(ANA_SESSION)
    const setlist = await createSetlist('Sarau')
    renderAppAt(`/repertorios/${setlist.id}`)
    const dialog = await openMembersDialog(/Convidar/, 'Tocar junto: Sarau')
    const writeText = vi.fn().mockResolvedValue(undefined)
    stubClipboard({ writeText })
    fireEvent.click(dialog.getByRole('button', { name: 'Copiar link do modo letra' }))
    expect(await screen.findByText('Link do modo letra copiado')).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/letra/plateia1`)
    await userEvent.click(dialog.getByRole('button', { name: 'Desativar' }))
    expect(await screen.findByText('Link do modo letra desativado')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining(`/api/setlists/${setlist.id}/audience`), expect.objectContaining({ method: 'DELETE' }))
  })

  it('sem área de transferência, ainda cria o link', async () => {
    stubSharingServer({ 'POST /api/setlists/': () => ({ body: { token: 'abc123' } }) })
    await saveSession(ANA_SESSION)
    const setlist = await createSetlist('Ensaio')
    renderAppAt(`/repertorios/${setlist.id}`)
    const dialog = await openMembersDialog(/Convidar/, 'Tocar junto: Ensaio')
    stubClipboard(undefined)
    fireEvent.click(dialog.getByRole('button', { name: 'Copiar link' }))
    expect(await screen.findByText('Link copiado · quem entrar edita')).toBeInTheDocument()
  })

  it('convidar pelo @usuário esconde quem já está e mantém o termo quando falha', async () => {
    stubSharingServer({
      '/api/users/search': () => ({ body: { users: [{ ...CAIO, avatarUrl: null }, { userId: 'ana', username: 'ana', artistName: 'Ana Lima', avatarUrl: null }] } }),
      'POST /api/setlists/sarau/members': () => ({ status: 409, body: { error: '@caio já está no repertório' } }),
    })
    await seedSharedSetlist('owner')
    renderAppAt('/repertorios/sarau')
    const dialog = await openMembersDialog(/Convidar/, 'Tocar junto: Sarau de dezembro')
    await userEvent.click(within(dialog.getByRole('radiogroup', { name: 'Nível de quem você convidar' })).getByRole('radio', { name: 'Só lê' }))
    const input = dialog.getByLabelText('Convidar por @usuário')
    await userEvent.type(input, '@ca')
    await userEvent.click(await dialog.findByRole('button', { name: /Caio Prado/ }))
    expect(await screen.findByText('@caio já está no repertório')).toBeInTheDocument()
    expect(dialog.queryByRole('button', { name: /Ana Lima/ })).not.toBeInTheDocument()
    expect(input).toHaveValue('@ca')
  })

  it('o dono muda o nível de alguém e tira a pessoa do repertório', async () => {
    const fetchMock = stubSharingServer({ 'PATCH /api/setlists/sarau/members/caio': () => ({ body: {} }), 'DELETE /api/setlists/sarau/members/caio': () => ({ body: {} }) })
    await seedSharedSetlist('owner')
    await database.setlists.update('sarau', { members: [...(await database.setlists.get('sarau'))!.members, CAIO] })
    renderAppAt('/repertorios/sarau')
    const dialog = await openMembersDialog(/Convidar/, 'Tocar junto: Sarau de dezembro')
    const members = within(dialog.getByRole('list', { name: 'Pessoas no repertório' }))
    expect(await members.findByText('Bruno Souza (você)')).toBeInTheDocument()
    expect(members.getByText(/Bruno Souza/)).toHaveTextContent('Bruno Souza (você)')
    expect(members.getAllByText('dono')).toHaveLength(2)
    await userEvent.click(within(members.getByRole('radiogroup', { name: 'Nível de Caio Prado' })).getByRole('radio', { name: 'Edita' }))
    expect(await screen.findByText('Caio Prado agora edita')).toBeInTheDocument()
    await userEvent.click(members.getByRole('button', { name: 'Tirar Caio Prado do repertório' }))
    expect(await screen.findByText('Caio Prado saiu do repertório')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/api/setlists/sarau/members/caio'), expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ role: 'editor' }) }))
  })

  it('quem só lê vê as pessoas, fecha a janela e não consegue sair sem internet', async () => {
    stubSharingServer({ 'DELETE /api/setlists/sarau/members/bruno': () => ({ status: 500, body: {} }) })
    await seedSharedSetlist('viewer')
    const router = renderAppAt('/repertorios/sarau')
    const dialog = await openMembersDialog(/Pessoas/, 'Pessoas em Sarau de dezembro')
    expect(dialog.getByText('Só o dono convida pessoas e muda o nível delas.')).toBeInTheDocument()
    expect(dialog.getByText('só lê')).toBeInTheDocument()
    expect(dialog.queryByRole('button', { name: /^Tirar/ })).not.toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'Sair do repertório' }))
    expect(await screen.findByText('Não deu para completar agora. Tente de novo em instantes.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/repertorios/sarau')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Pessoas em Sarau de dezembro' })).not.toBeInTheDocument())
  })

  it('quem só lê sai do repertório e volta para a lista', async () => {
    stubSharingServer({ 'DELETE /api/setlists/sarau/members/bruno': () => ({ body: {} }) })
    await seedSharedSetlist('viewer')
    const router = renderAppAt('/repertorios/sarau')
    const dialog = await openMembersDialog(/Pessoas/, 'Pessoas em Sarau de dezembro')
    await userEvent.click(dialog.getByRole('button', { name: 'Sair do repertório' }))
    expect(await screen.findByText('Você saiu de Sarau de dezembro')).toBeInTheDocument()
    await waitFor(() => expect(router.state.location.pathname).toBe('/repertorios'))
  })

  it('num repertório compartilhado, mostra quem adicionou cada música', async () => {
    stubSharingServer({})
    await seedSharedSetlist('editor')
    await database.setlistItems.bulkAdd([
      { id: 'item-sem-autor', setlistId: 'sarau', position: 'W', kind: 'song', songId: 'luar', label: '', note: '', transposeOverride: null, addedById: null, updatedAt: 1, dirty: 0 },
      { id: 'item-de-ex-membro', setlistId: 'sarau', position: 'X', kind: 'song', songId: 'luar', label: '', note: '', transposeOverride: null, addedById: 'saiu', updatedAt: 1, dirty: 0 },
    ])
    renderAppAt('/repertorios/sarau')
    expect(await screen.findAllByRole('link', { name: 'Luar de Quintal' })).toHaveLength(3)
    expect(screen.getAllByText(/^adicionada por/)).toEqual([screen.getByText('adicionada por Ana')])
  })

  it('quem só lê vê o tom salvo na música quando o show não muda o tom', async () => {
    stubSharingServer({})
    await seedSharedSetlist('viewer')
    await database.setlistItems.update('item-luar', { transposeOverride: null })
    renderAppAt('/repertorios/sarau')
    expect(await screen.findByRole('status', { name: 'Tom neste show' })).toHaveTextContent(/^D$/)
  })
})
