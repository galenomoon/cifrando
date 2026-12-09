import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderAppAt } from '../../test/render-app-at'

function stubProfileResponse(status: number, body: unknown) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: status === 200, status, json: async () => body }))
}

describe('Perfil público', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('mostra a pessoa e as cifras públicas, só para ler', async () => {
    stubProfileResponse(200, { profile: { username: 'galeno', artistName: 'Galeno', avatarUrl: '/api/public/users/galeno/avatar?v=1', links: [{ platform: 'instagram', url: 'https://www.instagram.com/galeno' }], songs: [{ id: 'do-galeno', title: 'Tua Exceção', artist: 'Galeno', originalKey: 'G' }] } })
    renderAppAt('/u/galeno')
    expect(await screen.findByRole('heading', { name: 'Galeno' })).toBeInTheDocument()
    expect(screen.getByText('@galeno · 1 cifra pública')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Tua Exceção/ })).toHaveAttribute('href', '/p/do-galeno')
    expect(screen.queryByRole('button', { name: /Salvar/ })).not.toBeInTheDocument()
    const photos = screen.getAllByRole('img', { name: 'Galeno' })
    expect(photos).toHaveLength(2)
    photos.forEach(photo => expect(photo).toHaveAttribute('src', '/api/public/users/galeno/avatar?v=1'))
    expect(within(screen.getByRole('link', { name: /Tua Exceção/ })).getByRole('img', { name: 'Galeno' })).toBeInTheDocument()
    const instagram = screen.getByRole('link', { name: 'Instagram' })
    expect(instagram).toHaveAttribute('href', 'https://www.instagram.com/galeno')
    expect(instagram).toHaveAttribute('rel', 'noopener noreferrer nofollow')
  })

  it('explica quando a pessoa ainda não publicou nada', async () => {
    stubProfileResponse(200, { profile: { username: 'marina', artistName: 'Marina', avatarUrl: null, links: [], songs: [] } })
    renderAppAt('/u/marina')
    expect(await screen.findByText('Marina ainda não publicou composições.')).toBeInTheDocument()
  })

  it('explica quando o @ não existe', async () => {
    stubProfileResponse(404, {})
    renderAppAt('/u/ninguem')
    expect(await screen.findByText('Ninguém usa o nome de usuário @ninguem.')).toBeInTheDocument()
  })
})
