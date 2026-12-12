import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CirclePhoto } from './circle-photo'

function renderPhoto(source: string | null) {
  return render(<CirclePhoto source={source} label="Ana Lima" sizeClassName="size-8" fallback={<span>AL</span>} />)
}

describe('Foto redonda', () => {
  it('mostra as iniciais sem foto', () => {
    renderPhoto(null)
    expect(screen.getByText('AL')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('troca as iniciais pela foto quando ela termina de carregar', () => {
    renderPhoto('/avatar.jpg')
    const photo = screen.getByRole('img', { name: 'Ana Lima' })
    expect(screen.getByText('AL')).toBeInTheDocument()
    expect(photo).toHaveClass('opacity-0')
    fireEvent.load(photo)
    expect(screen.queryByText('AL')).not.toBeInTheDocument()
    expect(photo).toHaveClass('opacity-100')
  })

  it('volta às iniciais quando a foto não abre e tenta de novo com outro endereço', () => {
    const { rerender } = renderPhoto('/quebrada.jpg')
    fireEvent.error(screen.getByRole('img', { name: 'Ana Lima' }))
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('AL')).toBeInTheDocument()
    rerender(<CirclePhoto source="/nova.jpg" label="Ana Lima" sizeClassName="size-8" fallback={<span>AL</span>} />)
    expect(screen.getByRole('img', { name: 'Ana Lima' })).toHaveAttribute('src', '/nova.jpg')
  })
})
