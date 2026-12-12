import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { RemoteSearchState } from '../../../hooks/use-remote-search'
import { RemoteResultsSection } from './remote-results-section'

function renderSection(search: RemoteSearchState<string>) {
  return render(
    <RemoteResultsSection
      title="Perfis"
      search={search}
      emptyMessage="Nenhum perfil com esse nome"
      offlineMessage="Conecte-se para buscar perfis"
      errorMessage="A busca de perfis falhou"
      renderResult={result => <p key={result}>{result}</p>}
    />,
  )
}

describe('Seção de resultados remotos', () => {
  it('não aparece sem busca', () => {
    const { container } = renderSection({ status: 'idle' })
    expect(container).toBeEmptyDOMElement()
  })

  it('mostra que está buscando', () => {
    renderSection({ status: 'loading' })
    expect(screen.getByRole('heading', { name: 'Perfis' })).toBeInTheDocument()
    expect(screen.getByLabelText('Buscando: Perfis')).toBeInTheDocument()
  })

  it('explica falta de conexão, erro e busca sem resultado', () => {
    renderSection({ status: 'offline' })
    expect(screen.getByText('Conecte-se para buscar perfis')).toBeInTheDocument()
    renderSection({ status: 'error' })
    expect(screen.getByText('A busca de perfis falhou')).toBeInTheDocument()
    renderSection({ status: 'results', results: [] })
    expect(screen.getByText('Nenhum perfil com esse nome')).toBeInTheDocument()
  })

  it('lista os resultados', () => {
    renderSection({ status: 'results', results: ['ana', 'bruno'] })
    expect(screen.getByText('ana')).toBeInTheDocument()
    expect(screen.getByText('bruno')).toBeInTheDocument()
    expect(screen.queryByLabelText('Buscando: Perfis')).not.toBeInTheDocument()
  })
})
