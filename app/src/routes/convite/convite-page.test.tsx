import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveSession } from '../../database/meta-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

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
})
