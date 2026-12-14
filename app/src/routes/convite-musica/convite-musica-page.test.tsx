import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveSession } from '../../database/meta-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

const BRUNO_SESSION = { token: 't', user: { id: 'bruno', email: 'b@x.com', username: 'bruno', artistName: 'Bruno' } }
const PREVIEW = { songId: 'mare', songTitle: 'Maré', authorName: 'Ana Lima', authorUsername: 'ana' }

function respondWithJson(status: number, body: unknown) {
  return Promise.resolve({ ok: status < 400, status, json: async () => body })
}

function stubSongInviteServer(acceptResponse: () => Promise<unknown>) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      if (url.includes('/api/song-invites/') && init?.method === 'POST') return acceptResponse()
      if (url.includes('/api/song-invites/')) return respondWithJson(200, PREVIEW)
      if (url.includes('/api/public/songs/')) return respondWithJson(200, { song: { id: 'mare', title: 'Maré', artist: 'Ana', originalKey: 'Em', content: 'Em', mediaLinks: [], authorName: 'Ana Lima', authorUsername: 'ana', authorAvatarUrl: null } })
      return Promise.reject(new TypeError('Failed to fetch'))
    }),
  )
}

describe('Convite para uma música', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('quem já tem conta abre a música direto', async () => {
    stubSongInviteServer(() => respondWithJson(200, { songId: 'mare' }))
    await saveSession(BRUNO_SESSION)
    const router = renderAppAt('/convite-musica/segredo')
    expect(await screen.findByText('Ana Lima (@ana) compartilhou com você')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Abrir a música' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/p/mare'))
    expect(await screen.findByText(/composição de/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Abrir a música' })).not.toBeInTheDocument()
  })

  it('sem conta, abre direto em criar conta', async () => {
    stubSongInviteServer(() => respondWithJson(200, { songId: 'mare' }))
    renderAppAt('/convite-musica/segredo')
    await userEvent.click(await screen.findByRole('button', { name: 'Abrir a música' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Entre para sincronizar' }))
    expect(dialog.getByText(/Crie sua conta \(ou entre\)/)).toBeInTheDocument()
    expect(dialog.getByRole('radio', { name: 'Criar conta' })).toHaveAttribute('aria-checked', 'true')
  })

  it('explica quando não dá para aceitar', async () => {
    stubSongInviteServer(() => respondWithJson(404, { error: 'Este convite não vale mais: peça um link novo para quem convidou' }))
    await saveSession(BRUNO_SESSION)
    renderAppAt('/convite-musica/segredo')
    await userEvent.click(await screen.findByRole('button', { name: 'Abrir a música' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Este convite não vale mais')
  })

  it('convite inválido ou sem conexão', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }))
    renderAppAt('/convite-musica/velho')
    expect(await screen.findByText('Convite inválido')).toBeInTheDocument()
  })

  it('sem conexão para abrir o convite', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }))
    renderAppAt('/convite-musica/qualquer')
    expect(await screen.findByText('Sem conexão')).toBeInTheDocument()
  })

  it.each([
    ['chegar', (answer: { resolve: (value: unknown) => void }) => answer.resolve({ ok: true, status: 200, json: async () => PREVIEW })],
    ['falhar', (answer: { reject: (reason: unknown) => void }) => answer.reject(new TypeError('Failed to fetch'))],
  ])('sair da página antes de o convite %s não dá erro', async (_outcome, settle) => {
    const answers: { resolve: (value: unknown) => void; reject: (reason: unknown) => void }[] = []
    vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve, reject) => answers.push({ resolve, reject }))))
    const router = renderAppAt('/convite-musica/um')
    await waitFor(() => expect(answers.length).toBeGreaterThan(0))
    await router.navigate('/ajustes')
    expect(await screen.findByRole('heading', { name: 'Ajustes' })).toBeInTheDocument()
    answers.forEach(settle)
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(screen.queryByText('Convite inválido')).not.toBeInTheDocument()
  })
})
