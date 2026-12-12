import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ProfilePhotoPicker } from './profile-photo-picker'

const PHOTO = new File(['foto'], 'eu.png', { type: 'image/png' })

function readDropZone() {
  return screen.getByText('Arraste uma foto para cá')
}

function dropFiles(files: File[]) {
  const drop = createEvent.drop(readDropZone())
  Object.defineProperty(drop, 'dataTransfer', { value: { files } })
  fireEvent(readDropZone(), drop)
}

describe('Escolher foto de perfil', () => {
  it('entrega a foto tirada na hora ou escolhida da galeria', async () => {
    const onPick = vi.fn()
    render(<ProfilePhotoPicker onPick={onPick} />)
    await userEvent.upload(screen.getByLabelText('Tirar foto'), PHOTO)
    await userEvent.upload(screen.getByLabelText('Escolher da galeria'), PHOTO)
    expect(onPick).toHaveBeenCalledTimes(2)
    expect(onPick).toHaveBeenCalledWith(PHOTO)
  })

  it('não faz nada quando a pessoa fecha a galeria sem escolher', () => {
    const onPick = vi.fn()
    render(<ProfilePhotoPicker onPick={onPick} />)
    fireEvent.change(screen.getByLabelText('Escolher da galeria'), { target: { files: [] } })
    expect(onPick).not.toHaveBeenCalled()
  })

  it('destaca a área ao arrastar e entrega a foto solta nela', () => {
    const onPick = vi.fn()
    render(<ProfilePhotoPicker onPick={onPick} />)
    fireEvent.dragOver(readDropZone())
    expect(readDropZone()).toHaveClass('border-accent')
    fireEvent.dragLeave(readDropZone())
    expect(readDropZone()).toHaveClass('border-border')
    fireEvent.dragOver(readDropZone())
    dropFiles([PHOTO])
    expect(readDropZone()).toHaveClass('border-border')
    expect(onPick).toHaveBeenCalledWith(PHOTO)
  })

  it('ignora quando o que foi solto não é arquivo', () => {
    const onPick = vi.fn()
    render(<ProfilePhotoPicker onPick={onPick} />)
    dropFiles([])
    expect(onPick).not.toHaveBeenCalled()
  })
})
