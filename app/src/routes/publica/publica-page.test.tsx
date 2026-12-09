import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderAppAt } from '../../test/render-app-at'

describe('Página pública', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('mostra a composição com o autor', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ song: { id: 'x', title: 'Maré', artist: 'Ana', originalKey: 'Em', content: 'Em  C\nletra', authorName: 'Ana Lima', authorUsername: 'ana' } }),
      }),
    )
    renderAppAt('/p/x')
    expect(await screen.findByRole('heading', { name: 'Maré' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ana Lima (@ana)' })).toHaveAttribute('href', '/u/ana')
    expect(screen.getByText('letra')).toBeInTheDocument()
  })

  it('explica quando não existe', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }))
    renderAppAt('/p/y')
    expect(await screen.findByText('Música não encontrada')).toBeInTheDocument()
  })
})
