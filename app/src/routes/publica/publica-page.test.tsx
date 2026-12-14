import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveSession } from '../../database/meta-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

describe('Página pública', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('mostra a composição com o autor', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ song: { id: 'x', title: 'Maré', artist: 'Ana', originalKey: 'Em', content: 'Em  C\nletra', authorName: 'Ana Lima', authorUsername: 'ana', authorAvatarUrl: '/api/public/users/ana/avatar?v=3', mediaLinks: [] } }),
      }),
    )
    renderAppAt('/p/x')
    expect(await screen.findByRole('heading', { name: 'Maré' })).toBeInTheDocument()
    const author = screen.getByRole('link', { name: /Ana Lima \(@ana\)/ })
    expect(author).toHaveAttribute('href', '/u/ana')
    expect(within(author).getByRole('img', { name: 'Ana Lima' })).toHaveAttribute('src', '/api/public/users/ana/avatar?v=3')
    expect(screen.getByText('letra')).toBeInTheDocument()
  })

  it('explica quando não existe', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }))
    renderAppAt('/p/y')
    expect(await screen.findByText('Música não encontrada')).toBeInTheDocument()
  })

  it('tocar num acorde da composição pública não abre nada', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ song: { id: 'x', title: 'Maré', artist: 'Ana', originalKey: 'Em', content: 'Em  C\nletra', authorName: 'Ana Lima', authorUsername: 'ana', authorAvatarUrl: null, mediaLinks: [] } }),
      }),
    )
    renderAppAt('/p/x')
    await userEvent.click(await screen.findByRole('button', { name: 'Em' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('explica quando o servidor erra', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }))
    renderAppAt('/p/z')
    expect(await screen.findByText('Não deu para abrir')).toBeInTheDocument()
  })

  it('quem abre o link também pode ouvir a música pelo fone', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ song: { id: 'x', title: 'Maré', artist: 'Ana', originalKey: 'Em', content: 'Em', authorName: 'Ana Lima', authorUsername: 'ana', authorAvatarUrl: null, mediaLinks: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'] } }),
      }),
    )
    renderAppAt('/p/x')
    await userEvent.click(await screen.findByRole('button', { name: 'Ouvir a música' }))
    const player = screen.getByRole('region', { name: 'Ouvir Maré' })
    await userEvent.click(within(player).getByRole('button', { name: 'Fechar o player' }))
    expect(screen.queryByRole('region', { name: 'Ouvir Maré' })).not.toBeInTheDocument()
  })

  it('música privada pede para entrar e mostra depois que a conta convidada entra', async () => {
    const song = { id: 'x', title: 'Segredo', artist: 'Ana', originalKey: 'Em', content: 'Em', authorName: 'Ana Lima', authorUsername: 'ana', authorAvatarUrl: null, mediaLinks: [] }
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init: RequestInit = {}) => {
        const isSignedIn = Boolean((init.headers as Record<string, string> | undefined)?.Authorization)
        if (!isSignedIn) return Promise.resolve({ ok: false, status: 401, json: async () => ({}) })
        return Promise.resolve({ ok: true, status: 200, json: async () => ({ song }) })
      }),
    )
    renderAppAt('/p/x')
    const privateNotice = (await screen.findByText('Música privada')).closest('div')!.parentElement!
    await userEvent.click(within(privateNotice).getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('dialog', { name: 'Entre para sincronizar' })).toBeInTheDocument()
    await saveSession({ token: 't', user: { id: 'bruno', email: 'b@x.com', username: 'bruno', artistName: 'Bruno' } })
    expect(await screen.findByRole('heading', { name: 'Segredo' })).toBeInTheDocument()
  })
})
