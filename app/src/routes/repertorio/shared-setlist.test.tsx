import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../../database/cifrando-database'
import { collectLocalChanges } from '../../sync/collect-local-changes'
import { openSongSettings } from '../../test/song-viewer-actions'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedSharedSetlist } from '../../test/seed-shared-setlist'

function stubSharingApi(routes: Record<string, () => unknown>) {
  const fetchMock = vi.fn((url: string) => {
    const route = Object.keys(routes).find(path => url.includes(path))
    const body = route ? routes[route]() : { cursor: 1, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], setlistSongs: [], deletions: [] } }
    return Promise.resolve({ ok: true, status: 200, json: async () => body })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('Repertório compartilhado', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('quem só lê vê o repertório sem controles de edição', async () => {
    stubSharingApi({})
    await seedSharedSetlist('viewer')
    await database.setlistItems.add({ id: 'pausa', setlistId: 'sarau', position: 'W', kind: 'break', songId: null, label: 'Bis', note: '', transposeOverride: null, addedById: 'ana', updatedAt: 1, dirty: 0 })
    renderAppAt('/repertorios/sarau')
    expect(await screen.findByText('Você pode ler e tocar este repertório. Quem edita: Ana.')).toBeInTheDocument()
    expect(await screen.findByRole('textbox', { name: 'Nome da divisória' })).toHaveAttribute('readonly')
    expect(screen.queryByRole('button', { name: 'Música' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Mover/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Tirar/ })).not.toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Tom neste show' })).toHaveTextContent('E*')
    expect(screen.getByText(/ · por Ana$/)).toBeInTheDocument()
    expect(screen.queryByText(/Segure uma música para anotar/)).not.toBeInTheDocument()
    expect(screen.getByText('Ana na voz')).toBeInTheDocument()
  })

  it('quem só lê não muda o tom do show e o sync não envia nada dele', async () => {
    stubSharingApi({})
    await seedSharedSetlist('viewer')
    renderAppAt('/repertorios/sarau/musica/item-luar')
    const settings = await openSongSettings()
    const keyGroup = settings.getByRole('group', { name: 'Tom do show' })
    await userEvent.click(within(keyGroup).getByRole('button', { name: 'Meio tom acima' }))
    expect(await screen.findByText('O tom deste show é definido por quem edita o repertório')).toBeInTheDocument()
    expect((await database.setlistItems.get('item-luar'))?.transposeOverride).toBe(2)
    await database.setlistItems.update('item-luar', { dirty: 1 })
    await database.setlists.update('sarau', { dirty: 1 })
    const changes = await collectLocalChanges()
    expect(changes.setlists).toEqual([])
    expect(changes.setlistItems).toEqual([])
  })

  it('músicas dos outros aparecem no repertório, não na biblioteca, e dá para salvar uma cópia', async () => {
    stubSharingApi({})
    await seedSharedSetlist('editor')
    renderAppAt('/repertorios/sarau/musica/item-luar')
    expect(await screen.findByRole('heading', { name: 'Luar de Quintal' })).toBeInTheDocument()
    expect(await database.songs.count()).toBe(0)
    await userEvent.click(await screen.findByRole('button', { name: 'Salvar na biblioteca' }))
    expect(await screen.findByText('Luar de Quintal foi para a sua biblioteca')).toBeInTheDocument()
    expect(await database.songs.toArray()).toEqual([expect.objectContaining({ title: 'Luar de Quintal', origin: 'fork', forkOfId: 'luar' })])
  })

  it('o dono copia o link de convite e convida pelo @usuário', async () => {
    const fetchMock = stubSharingApi({
      '/invites': () => ({ token: 'abc123' }),
      '/api/users/search': () => ({ users: [{ userId: 'caio', username: 'caio', artistName: 'Caio Prado' }] }),
      '/members': () => ({ userId: 'caio' }),
    })
    await seedSharedSetlist('owner')
    renderAppAt('/repertorios/sarau')
    await userEvent.click(await screen.findByRole('button', { name: /Convidar/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Tocar junto: Sarau de dezembro' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Copiar link' }))
    expect(await screen.findByText('Link copiado · quem entrar edita')).toBeInTheDocument()
    await userEvent.type(within(dialog).getByLabelText('Convidar por @usuário'), 'ca')
    await userEvent.click(await within(dialog).findByRole('button', { name: /Caio Prado/ }))
    expect(await screen.findByText('@caio entrou no repertório')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/api/setlists/sarau/members'), expect.objectContaining({ method: 'POST' }))
  })
})
