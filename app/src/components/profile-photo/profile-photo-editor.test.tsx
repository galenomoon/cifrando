import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OfflineError } from '../../services/offline-error'
import { readCurrentToast } from '../../stores/toast-store'
import { ProfilePhotoEditor } from './profile-photo-editor'

const api = vi.hoisted(() => ({ uploadProfilePhoto: vi.fn(), removeProfilePhoto: vi.fn() }))

vi.mock('../../services/profile-photo-api', () => api)
vi.mock('../../utils/crop-image-to-jpeg', () => ({ cropImageToJpeg: vi.fn().mockResolvedValue('/9j/AAAA') }))
vi.mock('react-easy-crop', () => ({ default: () => <div data-testid="cropper" /> }))

const PHOTO = new File(['foto'], 'eu.png', { type: 'image/png' })

describe('Editor da foto de perfil', () => {
  beforeEach(() => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:foto'), revokeObjectURL: vi.fn() }))
    api.removeProfilePhoto.mockReset()
  })
  afterEach(() => vi.unstubAllGlobals())

  it('cancelar o recorte volta à escolha e libera a foto da memória', async () => {
    render(<ProfilePhotoEditor hasPhoto={false} onClose={vi.fn()} />)
    expect(screen.queryByRole('button', { name: 'Remover foto' })).not.toBeInTheDocument()
    await userEvent.upload(screen.getByLabelText('Escolher da galeria'), PHOTO)
    expect(screen.getByTestId('cropper')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByLabelText('Escolher da galeria')).toBeInTheDocument()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:foto')
  })

  it('remove a foto, avisa e fecha', async () => {
    api.removeProfilePhoto.mockResolvedValue(undefined)
    const onClose = vi.fn()
    render(<ProfilePhotoEditor hasPhoto onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remover foto' }))
    expect(readCurrentToast()?.message).toBe('Foto de perfil removida')
    expect(onClose).toHaveBeenCalled()
  })

  it('explica que a foto só muda com internet e continua aberto', async () => {
    api.removeProfilePhoto.mockRejectedValue(new OfflineError())
    const onClose = vi.fn()
    render(<ProfilePhotoEditor hasPhoto onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remover foto' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão: a foto de perfil só muda com internet')
    expect(screen.getByRole('button', { name: 'Remover foto' })).toBeEnabled()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('volta sem mudar nada', async () => {
    const onClose = vi.fn()
    render(<ProfilePhotoEditor hasPhoto onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }))
    expect(onClose).toHaveBeenCalled()
  })
})
