import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveSession } from '../../database/meta-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

const BRUNO_SESSION = { token: 't', user: { id: 'bruno', email: 'b@x.com', username: 'bruno', artistName: 'Bruno' } }

function respondWithJson(status: number, body: unknown) {
  return Promise.resolve({ ok: status < 400, status, json: async () => body })
}

function stubInviteServer(acceptInviteResponse: () => Promise<unknown>) {
  vi.stubGlobal(
    'fetch',
    vi.fn((_url: string, init?: RequestInit) => {
      if (init?.method === 'POST') return acceptInviteResponse()
      return respondWithJson(200, { ...PREVIEW, role: 'editor' })
    }),
  )
}

const PREVIEW = { setlistId: 'sarau', setlistName: 'Sarau de dezembro', ownerName: 'Ana Lima', ownerUsername: 'ana', role: 'viewer' }

describe('Convite', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('mostra quem convidou e leva para dentro do repertório', async () => {
    await saveSession({ token: 't', user: { id: 'bruno', email: 'b@x.com', username: 'bruno', artistName: 'Bruno' } })
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string, init?: RequestInit) => {
        if (url.includes('/api/invites/') && init?.method === 'POST') return Promise.resolve({ ok: true, status: 200, json: async () => ({ setlistId: 'sarau' }) })
        if (url.includes('/api/invites/')) return Promise.resolve({ ok: true, status: 200, json: async () => PREVIEW })
        return Promise.resolve({ ok: true, status: 200, json: async () => ({ cursor: 1, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], setlistSongs: [], deletions: [] } }) })
      }),
    )
    const router = renderAppAt('/convite/abc')
    expect(await screen.findByRole('heading', { name: 'Sarau de dezembro' })).toBeInTheDocument()
    expect(screen.getByText('Ana Lima (@ana) convidou você para')).toBeInTheDocument()
    expect(screen.getByText('Você vai poder abrir e tocar o repertório.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Entrar no repertório' }))
    await expect.poll(() => router.state.location.pathname).toBe('/repertorios/sarau')
  })

  it('explica convite que não vale mais', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }))
    renderAppAt('/convite/velho')
    expect(await screen.findByText('Convite inválido')).toBeInTheDocument()
  })

  it('avisa quando não dá para abrir o convite sem internet', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    renderAppAt('/convite/abc')
    expect(await screen.findByText('Sem conexão')).toBeInTheDocument()
    expect(screen.getByText('Conecte-se para abrir o convite.')).toBeInTheDocument()
  })

  it('ignora a resposta do convite quando a pessoa já saiu da tela', async () => {
    const pendingPreviews: Array<{ resolve: (response: unknown) => void; reject: (error: unknown) => void }> = []
    vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve, reject) => pendingPreviews.push({ resolve, reject }))))
    const router = renderAppAt('/convite/abc')
    await waitFor(() => expect(pendingPreviews).toHaveLength(1))
    await router.navigate('/convite/def')
    await waitFor(() => expect(pendingPreviews).toHaveLength(2))
    pendingPreviews[0].resolve({ ok: true, status: 200, json: async () => PREVIEW })
    pendingPreviews[1].resolve({ ok: false, status: 404, json: async () => ({}) })
    expect(await screen.findByText('Convite inválido')).toBeInTheDocument()
    await router.navigate('/convite/ghi')
    await waitFor(() => expect(pendingPreviews).toHaveLength(3))
    await router.navigate('/convite/jkl')
    await waitFor(() => expect(pendingPreviews).toHaveLength(4))
    pendingPreviews[2].reject(new TypeError('Failed to fetch'))
    pendingPreviews[3].resolve({ ok: true, status: 200, json: async () => PREVIEW })
    expect(await screen.findByRole('heading', { name: 'Sarau de dezembro' })).toBeInTheDocument()
    expect(screen.queryByText('Sem conexão')).not.toBeInTheDocument()
  })

  it('mostra o motivo quando o servidor recusa a entrada', async () => {
    await saveSession(BRUNO_SESSION)
    let refuseInvite = (_response: unknown) => undefined as void
    stubInviteServer(() => new Promise(resolve => (refuseInvite = resolve)))
    const router = renderAppAt('/convite/abc')
    expect(await screen.findByText('Você vai poder adicionar músicas, reordenar e mudar o tom do show.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Entrar no repertório' }))
    expect(await screen.findByRole('button', { name: 'Entrando…' })).toBeDisabled()
    refuseInvite({ ok: false, status: 410, json: async () => ({ error: 'Este convite foi desativado pelo dono' }) })
    expect(await screen.findByRole('alert')).toHaveTextContent('Este convite foi desativado pelo dono')
    expect(screen.getByRole('button', { name: 'Entrar no repertório' })).toBeEnabled()
    expect(router.state.location.pathname).toBe('/convite/abc')
  })

  it('explica que entrar precisa de internet', async () => {
    await saveSession(BRUNO_SESSION)
    stubInviteServer(() => Promise.reject(new TypeError('Failed to fetch')))
    renderAppAt('/convite/abc')
    await userEvent.click(await screen.findByRole('button', { name: 'Entrar no repertório' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão: entrar num repertório precisa de internet')
  })
})
