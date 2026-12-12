import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readSession, saveSession } from '../../database/meta-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

const CROPPED_AREA = { x: 10, y: 20, width: 300, height: 300 }

vi.mock('react-easy-crop', () => ({
  default: function FakeCropper({ onCropComplete }: { onCropComplete: (area: unknown, areaPixels: unknown) => void }) {
    useEffect(() => onCropComplete(CROPPED_AREA, CROPPED_AREA), [onCropComplete])
    return <div data-testid="cropper" />
  },
}))

vi.mock('../../utils/crop-image-to-jpeg', () => ({
  cropImageToJpeg: vi.fn().mockResolvedValue('/9j/AAAA'),
}))

const GALENO = { id: 'galeno', email: 'galeno@exemplo.com', username: 'galeno', artistName: 'Galeno' }
const AVATAR_URL = '/api/public/users/galeno/avatar?v=1'

function respondJson(body: unknown, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: async () => body })
}

function stubAvatarApi(respond: (init: RequestInit) => Promise<unknown>) {
  const fetchMock = vi.fn((url: string, init: RequestInit) => {
    if (url.includes('/api/account/avatar')) return respond(init)
    return respondJson({ cursor: 1, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], deletions: [] } })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

async function openPhotoEditor() {
  renderAppAt('/')
  await userEvent.click((await screen.findAllByRole('button', { name: 'Conta de Galeno' }))[0])
  const dialog = await screen.findByRole('dialog', { name: 'Sua conta' })
  await userEvent.click(within(dialog).getByRole('button', { name: 'Mudar foto de perfil' }))
  return dialog
}

describe('Foto de perfil', () => {
  beforeEach(async () => {
    await resetDatabase()
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:foto'), revokeObjectURL: vi.fn() }))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('recorta a foto escolhida e envia, atualizando a conta', async () => {
    await saveSession({ token: 'token-galeno', user: GALENO })
    const fetchMock = stubAvatarApi(() => respondJson({ avatarUrl: AVATAR_URL }))
    const dialog = await openPhotoEditor()
    await userEvent.upload(within(dialog).getByLabelText('Escolher da galeria'), new File(['foto'], 'eu.png', { type: 'image/png' }))
    expect(within(dialog).getByTestId('cropper')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar foto' }))
    await expect.poll(async () => (await readSession())?.user.avatarUrl).toBe(AVATAR_URL)
    const [, init] = fetchMock.mock.calls.find(([url]) => url.includes('/api/account/avatar'))!
    expect(init).toMatchObject({ method: 'PUT', body: JSON.stringify({ image: '/9j/AAAA' }) })
    expect(await within(dialog).findByRole('img', { name: 'Galeno' })).toHaveAttribute('src', AVATAR_URL)
    await waitFor(() => {
      const accountButtons = screen.getAllByRole('button', { name: 'Conta de Galeno' })
      accountButtons.forEach(button => expect(within(button).getByRole('img', { name: 'Galeno' })).toHaveAttribute('src', AVATAR_URL))
    })
  })

  it('explica quando o arquivo não é imagem', async () => {
    await saveSession({ token: 'token-galeno', user: GALENO })
    stubAvatarApi(() => respondJson({}))
    const dialog = await openPhotoEditor()
    const user = userEvent.setup({ applyAccept: false })
    await user.upload(within(dialog).getByLabelText('Escolher da galeria'), new File(['texto'], 'notas.txt', { type: 'text/plain' }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Esse arquivo não é uma imagem: escolha uma foto (JPG, PNG ou HEIC)')
  })

  it('remove a foto e volta ao ícone de usuário', async () => {
    await saveSession({ token: 'token-galeno', user: { ...GALENO, avatarUrl: AVATAR_URL } })
    stubAvatarApi(() => respondJson({ avatarUrl: null }))
    const dialog = await openPhotoEditor()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remover foto' }))
    await expect.poll(async () => (await readSession())?.user.avatarUrl).toBeNull()
    await waitFor(() => expect(within(dialog).queryByRole('img', { name: 'Galeno' })).not.toBeInTheDocument())
  })

  it('mostra o motivo que o servidor devolve', async () => {
    await saveSession({ token: 'token-galeno', user: GALENO })
    stubAvatarApi(() => respondJson({ error: 'A foto tem 200 KB e o limite é 150 KB' }, 400))
    const dialog = await openPhotoEditor()
    await userEvent.upload(within(dialog).getByLabelText('Escolher da galeria'), new File(['foto'], 'eu.png', { type: 'image/png' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar foto' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('A foto tem 200 KB e o limite é 150 KB')
  })
})
