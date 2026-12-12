import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PublicResourceFailure } from './public-resource-failure'

function renderFailure(status: 'missing' | 'offline' | 'error') {
  render(<PublicResourceFailure status={status} missingTitle="Perfil não encontrado" missingDescription="Ninguém usa esse nome." offlineDescription="Conecte-se para ver este perfil." />)
}

describe('Falha ao abrir conteúdo público', () => {
  it('explica quando não existe', () => {
    renderFailure('missing')
    expect(screen.getByText('Perfil não encontrado')).toBeInTheDocument()
    expect(screen.getByText('Ninguém usa esse nome.')).toBeInTheDocument()
  })

  it('explica quando está sem conexão', () => {
    renderFailure('offline')
    expect(screen.getByText('Sem conexão')).toBeInTheDocument()
    expect(screen.getByText('Conecte-se para ver este perfil.')).toBeInTheDocument()
  })

  it('explica quando o servidor falhou', () => {
    renderFailure('error')
    expect(screen.getByText('Não deu para abrir')).toBeInTheDocument()
  })
})
