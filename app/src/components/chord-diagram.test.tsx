import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ChordDiagram } from './chord-diagram'

describe('ChordDiagram', () => {
  it('desenha a forma aberta com cordas soltas e abafadas', () => {
    const { container } = render(<ChordDiagram chord="C" />)
    expect(screen.getByRole('img', { name: 'Diagrama de C no violão' })).toHaveAttribute('width', '64')
    expect(screen.getByText('×')).toBeInTheDocument()
    expect(container.querySelectorAll('circle')).toHaveLength(5)
    expect(screen.queryByText('aprox.')).not.toBeInTheDocument()
  })

  it('indica a casa inicial das formas altas', () => {
    render(<ChordDiagram chord="Ebm7" width={92} />)
    expect(screen.getByRole('img', { name: 'Diagrama de Ebm7 no violão' })).toHaveTextContent('6')
  })

  it('avisa quando a forma é aproximada', () => {
    render(<ChordDiagram chord="G7(13)" />)
    expect(screen.getByRole('img', { name: 'Diagrama aproximado de G7(13) no violão, sem a extensão' })).toBeInTheDocument()
    expect(screen.getByText('aprox.')).toBeInTheDocument()
  })

  it('explica quando não conhece o acorde', () => {
    render(<ChordDiagram chord="C#9" />)
    expect(screen.getByText('Sem diagrama para C#9')).toBeInTheDocument()
  })
})
