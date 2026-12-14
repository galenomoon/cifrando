import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderAppAt } from '../../test/render-app-at'

function stubAudienceServer(status: number, body: unknown = {}) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body }))
}

describe('Modo letra pelo link', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('mostra o repertório na ordem, numerado, só com a letra', async () => {
    stubAudienceServer(200, {
      setlist: {
        name: 'Sarau de dezembro',
        eventDate: '2026-12-20',
        items: [
          { id: 'a', kind: 'song', title: 'Maré', artist: 'Ana', lyrics: '[Verso]\nnuma onda' },
          { id: 'b', kind: 'break', label: 'Intervalo' },
          { id: 'c', kind: 'song', title: 'Aquarela', artist: '', lyrics: '' },
        ],
      },
    })
    renderAppAt('/letra/segredo')
    expect(await screen.findByRole('heading', { name: 'Sarau de dezembro' })).toBeInTheDocument()
    const mare = within(screen.getByRole('article', { name: 'Maré' }))
    expect(mare.getByText('1')).toBeInTheDocument()
    expect(mare.getByText(/numa onda/)).toBeInTheDocument()
    expect(screen.getByText('Intervalo')).toBeInTheDocument()
    const aquarela = within(screen.getByRole('article', { name: 'Aquarela' }))
    expect(aquarela.getByText('2')).toBeInTheDocument()
    expect(aquarela.getByText('Letra não disponível.')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Abas abertas' })).not.toBeInTheDocument()
  })

  it('link desativado avisa', async () => {
    stubAudienceServer(404)
    renderAppAt('/letra/velho')
    expect(await screen.findByText('Link desativado')).toBeInTheDocument()
  })

  it('erro do servidor avisa', async () => {
    stubAudienceServer(500)
    renderAppAt('/letra/qualquer')
    expect(await screen.findByText('Não deu para abrir')).toBeInTheDocument()
  })

  it('link antigo de plateia abre no modo letra, e repertório sem data não mostra data', async () => {
    stubAudienceServer(200, { setlist: { name: 'Ensaio', eventDate: null, items: [] } })
    const router = renderAppAt('/plateia/ensaio')
    expect(await screen.findByRole('heading', { name: 'Ensaio' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/letra/ensaio')
    expect(screen.queryByText('sem data')).not.toBeInTheDocument()
  })
})
