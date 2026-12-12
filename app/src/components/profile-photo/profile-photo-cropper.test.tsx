import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ProfilePhotoCropper } from './profile-photo-cropper'

const CROPPED_AREA = { x: 10, y: 20, width: 300, height: 300 }

vi.mock('react-easy-crop', () => ({
  default: function FakeCropper({ zoom, onCropChange, onZoomChange, onCropComplete }: { zoom: number; onCropChange: (point: unknown) => void; onZoomChange: (zoom: number) => void; onCropComplete: (area: unknown, areaPixels: unknown) => void }) {
    useEffect(() => {
      if (zoom === 1) return
      onCropComplete(CROPPED_AREA, CROPPED_AREA)
    }, [zoom, onCropComplete])
    return (
      <div data-testid="cropper" data-zoom={zoom}>
        <button type="button" onClick={() => onCropChange({ x: 5, y: 5 })}>
          Arrastar
        </button>
        <button type="button" onClick={() => onZoomChange(2)}>
          Pinça
        </button>
      </div>
    )
  },
}))

function renderCropper(isSaving = false) {
  const handlers = { onCancel: vi.fn(), onConfirm: vi.fn() }
  render(<ProfilePhotoCropper source="blob:foto" isSaving={isSaving} {...handlers} />)
  return handlers
}

describe('Recortar foto de perfil', () => {
  it('só deixa salvar depois de enquadrar e entrega a área recortada', async () => {
    const { onConfirm } = renderCropper()
    expect(screen.getByRole('button', { name: 'Salvar foto' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Arrastar' }))
    fireEvent.change(screen.getByLabelText('Aproximar foto'), { target: { value: '2.5' } })
    expect(screen.getByTestId('cropper')).toHaveAttribute('data-zoom', '2.5')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar foto' }))
    expect(onConfirm).toHaveBeenCalledWith(CROPPED_AREA)
  })

  it('aproxima também pela pinça e deixa cancelar', async () => {
    const { onCancel } = renderCropper()
    await userEvent.click(screen.getByRole('button', { name: 'Pinça' }))
    expect(screen.getByLabelText('Aproximar foto')).toHaveValue('2')
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onCancel).toHaveBeenCalled()
  })

  it('trava os botões enquanto salva', () => {
    renderCropper(true)
    expect(screen.getByRole('button', { name: 'Salvando…' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
  })
})
