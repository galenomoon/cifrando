import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { KeyPill } from './key-pill'

describe('KeyPill', () => {
  it('não mostra nada sem tom', () => {
    const { container } = render(<KeyPill musicalKey="" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('destaca o tom transposto', () => {
    render(<KeyPill musicalKey="A" isTransposed />)
    expect(screen.getByText('A')).toHaveClass('text-accent')
  })

  it('mostra o tom original sem destaque', () => {
    render(<KeyPill musicalKey="G" />)
    expect(screen.getByText('G')).toHaveClass('text-text-muted')
  })
})
