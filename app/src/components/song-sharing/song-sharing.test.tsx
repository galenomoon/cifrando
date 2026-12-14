import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../../database/cifrando-database'
import { saveSession } from '../../database/meta-repository'
import { createComposition } from '../../database/studio-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

const ANA = { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' }
const BRUNO = { userId: 'bruno', username: 'bruno', artistName: 'Bruno Reis', avatarUrl: null, role: 'viewer' as const }

function respondJson(body: unknown, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: async () => body })
}

function stubSharingServer() {
  let viewers: { userId: string; username: string; artistName: string; avatarUrl: null; role: string }[] = []
  const fetchMock = vi.fn((url: string, init: RequestInit = {}) => {
    const method = init.method ?? 'GET'
    if (url.includes('/viewers/') && method === 'PATCH') {
      viewers = viewers.map(viewer => ({ ...viewer, role: JSON.parse(String(init.body)).role }))
      return respondJson({ role: 'editor' })
    }
    if (url.includes('/viewers/') && method === 'DELETE') {
      viewers = []
      return respondJson(null, 204)
    }
    if (url.endsWith('/viewers') && method === 'POST') {
      viewers = [{ ...BRUNO, role: JSON.parse(String(init.body)).role }]
      return respondJson({ userId: 'bruno' }, 201)
    }
    if (url.endsWith('/viewers')) return respondJson({ viewers })
    if (url.endsWith('/invites') && method === 'POST') return respondJson({ token: 'segredo' }, 201)
    if (url.endsWith('/invites')) return respondJson(null, 204)
    if (url.includes('/api/users/search')) return respondJson({ users: [BRUNO] })
    return respondJson({ cursor: 1, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], deletions: [] } })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

async function openSharingDialog(visibility: 'private' | 'unlisted' = 'private') {
  const composition = await createComposition('Ana Lima')
  await database.songs.update(composition.id, { title: 'Maré', visibility })
  renderAppAt(`/estudio/${composition.id}`)
  await userEvent.click(await screen.findByRole('button', { name: /^Compartilhar · / }))
  return { songId: composition.id, dialog: within(await screen.findByRole('dialog', { name: 'Compartilhar' })) }
}

describe('Compartilhar uma música', () => {
  beforeEach(resetDatabase)
  afterEach(() => {
    vi.unstubAllGlobals()
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
  })

  it('sem conta, pede para entrar antes de copiar o link ou convidar', async () => {
    const { dialog } = await openSharingDialog()
    expect(dialog.queryByRole('button', { name: 'Copiar link da música' })).not.toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('dialog', { name: 'Entre para sincronizar' })).toBeInTheDocument()
  })

  it('privada: convida por @, lista quem vê, tira o acesso e copia o link de convite', async () => {
    const fetchMock = stubSharingServer()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    await saveSession({ token: 't', user: ANA })
    const { songId, dialog } = await openSharingDialog()
    const people = within(await screen.findByRole('region', { name: 'Pessoas com acesso' }))
    await userEvent.type(people.getByRole('textbox', { name: 'Convidar por @usuário' }), 'bru')
    await userEvent.click(await people.findByRole('button', { name: /Bruno Reis/ }))
    expect(await screen.findByText('@bruno já pode ver')).toBeInTheDocument()
    const viewerList = within(await people.findByRole('list', { name: 'Quem pode ver' }))
    expect(viewerList.getByText('Bruno Reis')).toBeInTheDocument()
    await userEvent.click(within(viewerList.getByRole('radiogroup', { name: 'O que Bruno Reis pode fazer' })).getByRole('radio', { name: 'Pode editar' }))
    expect(await screen.findByText('Bruno Reis agora pode editar')).toBeInTheDocument()
    await userEvent.click(viewerList.getByRole('button', { name: 'Tirar o acesso de Bruno Reis' }))
    await waitFor(() => expect(people.queryByRole('list', { name: 'Quem pode ver' })).not.toBeInTheDocument())
    await userEvent.click(people.getByRole('button', { name: 'Copiar link de convite' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/convite-musica/segredo`))
    await userEvent.click(people.getByRole('button', { name: 'Desativar links' }))
    expect(await screen.findByText('Links de convite desativados')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining(`/api/songs/${songId}/invites`), expect.objectContaining({ method: 'DELETE' }))
    await userEvent.click(dialog.getByRole('button', { name: 'Copiar link da música' }))
    expect(writeText).toHaveBeenLastCalledWith(`${window.location.origin}/p/${songId}`)
  })

  it('convida já podendo editar, mesmo numa música não listada', async () => {
    const fetchMock = stubSharingServer()
    await saveSession({ token: 't', user: ANA })
    await openSharingDialog('unlisted')
    const people = within(await screen.findByRole('region', { name: 'Pessoas com acesso' }))
    await userEvent.click(within(people.getByRole('radiogroup', { name: 'O que quem você convidar pode fazer' })).getByRole('radio', { name: 'Pode editar' }))
    await userEvent.type(people.getByRole('textbox', { name: 'Convidar por @usuário' }), 'bru')
    await userEvent.click(await people.findByRole('button', { name: /Bruno Reis/ }))
    expect(await screen.findByText('@bruno já pode editar')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/viewers'), expect.objectContaining({ body: JSON.stringify({ username: 'bruno', role: 'editor' }) }))
    await userEvent.click(within(await people.findByRole('radiogroup', { name: 'O que Bruno Reis pode fazer' })).getByRole('radio', { name: 'Pode ver' }))
    expect(await screen.findByText('Bruno Reis agora pode só ver')).toBeInTheDocument()
  })

  it('explica quando não dá para ver as pessoas e quando o convite falha', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await saveSession({ token: 't', user: ANA })
    await openSharingDialog()
    expect(await screen.findByText('Sem conexão: convidar pessoas precisa de internet')).toBeInTheDocument()
  })

  it('convite por @ recusado pelo servidor mantém o que foi digitado', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string, init: RequestInit = {}) => {
        if (url.endsWith('/viewers') && init.method === 'POST') return respondJson({ error: 'Não existe ninguém com o usuário @caio' }, 404)
        if (url.endsWith('/viewers')) return respondJson({ viewers: [BRUNO] })
        if (url.includes('/api/users/search')) return respondJson({ users: [BRUNO, { ...BRUNO, userId: 'caio', username: 'caio', artistName: 'Caio Luz' }] })
        if (url.includes('/viewers/')) return respondJson({ error: 'Só quem escreveu a música pode convidar pessoas' }, 403)
        return respondJson({ cursor: 1, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], deletions: [] } })
      }),
    )
    await saveSession({ token: 't', user: ANA })
    await openSharingDialog()
    const people = within(await screen.findByRole('region', { name: 'Pessoas com acesso' }))
    const field = people.getByRole('textbox', { name: 'Convidar por @usuário' })
    await userEvent.type(field, 'ca')
    fireEvent.click(await people.findByRole('button', { name: /Caio Luz/ }))
    expect(await screen.findByText('Não existe ninguém com o usuário @caio')).toBeInTheDocument()
    expect(field).toHaveValue('ca')
    await userEvent.click(within(people.getByRole('radiogroup', { name: 'O que Bruno Reis pode fazer' })).getByRole('radio', { name: 'Pode editar' }))
    expect(await screen.findByText('Só quem escreveu a música pode convidar pessoas')).toBeInTheDocument()
    await userEvent.click(people.getByRole('button', { name: 'Tirar o acesso de Bruno Reis' }))
    await waitFor(() => expect(screen.getAllByText('Só quem escreveu a música pode convidar pessoas').length).toBeGreaterThan(0))
    expect(people.getByRole('list', { name: 'Quem pode ver' })).toBeInTheDocument()
  })

  it('fechar antes de a lista de pessoas chegar não dá erro', async () => {
    let answerViewers: (value: unknown) => void = () => undefined
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.endsWith('/viewers')) return new Promise(resolve => (answerViewers = resolve))
        return respondJson({ cursor: 1, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], deletions: [] } })
      }),
    )
    await saveSession({ token: 't', user: ANA })
    await openSharingDialog()
    await userEvent.keyboard('{Escape}')
    answerViewers({ ok: true, status: 200, json: async () => ({ viewers: [] }) })
    expect(screen.queryByRole('dialog', { name: 'Compartilhar' })).not.toBeInTheDocument()
  })

  it('fechar antes de a lista de pessoas falhar não dá erro', async () => {
    let failViewers: (reason: unknown) => void = () => undefined
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.endsWith('/viewers')) return new Promise((_resolve, reject) => (failViewers = reject))
        return respondJson({ cursor: 1, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], deletions: [] } })
      }),
    )
    await saveSession({ token: 't', user: ANA })
    await openSharingDialog()
    await userEvent.keyboard('{Escape}')
    failViewers(new TypeError('Failed to fetch'))
    expect(screen.queryByRole('dialog', { name: 'Compartilhar' })).not.toBeInTheDocument()
  })
})
