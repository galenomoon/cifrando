import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'
import { openSongMoreMenu } from '../test/song-viewer-actions'

const SIZE_BEFORE_FLOATING = { type: 'Physical', width: 2560, height: 1640 }

const fakeWindow = vi.hoisted(() => ({
  innerSize: vi.fn(),
  setAlwaysOnTop: vi.fn(),
  setVisibleOnAllWorkspaces: vi.fn(),
  setSize: vi.fn(),
}))

vi.mock('@tauri-apps/api/window', () => ({
  getCurrentWindow: () => fakeWindow,
  LogicalSize: class {
    width: number
    height: number
    constructor(width: number, height: number) {
      this.width = width
      this.height = height
    }
  },
}))

describe('Janela flutuante (app de Mac)', () => {
  beforeEach(async () => {
    Object.assign(window, { __TAURI_INTERNALS__: {} })
    fakeWindow.innerSize.mockResolvedValue(SIZE_BEFORE_FLOATING)
    await resetDatabase()
  })
  afterEach(() => {
    Reflect.deleteProperty(window, '__TAURI_INTERNALS__')
    vi.clearAllMocks()
  })

  it('flutua por cima dos outros apps e volta ao tamanho de antes', async () => {
    const song = await seedSong('Aquarela')
    const router = renderAppAt(`/musica/${song.id}`)
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: 'Flutuar sobre outros apps' }))
    await screen.findByText('Flutuando por cima dos outros apps')
    expect(fakeWindow.setAlwaysOnTop).toHaveBeenCalledWith(true)
    expect(fakeWindow.setVisibleOnAllWorkspaces).toHaveBeenCalledWith(true)
    expect(fakeWindow.setSize).toHaveBeenCalledWith({ width: 420, height: 680 })
    expect(screen.queryByRole('navigation', { name: 'Abas' })).not.toBeInTheDocument()
    expect((await openSongMoreMenu()).queryByRole('menuitem', { name: 'Flutuar sobre outros apps' })).not.toBeInTheDocument()
    await userEvent.keyboard('{Escape}')

    await userEvent.click(screen.getByRole('button', { name: 'Voltar ao normal' }))
    await waitFor(() => expect(screen.queryByText('Flutuando por cima dos outros apps')).not.toBeInTheDocument())
    expect(fakeWindow.setAlwaysOnTop).toHaveBeenLastCalledWith(false)
    expect(fakeWindow.setSize).toHaveBeenLastCalledWith(SIZE_BEFORE_FLOATING)
    await act(() => router.navigate('/'))
    expect(await screen.findByRole('navigation', { name: 'Abas' })).toBeInTheDocument()
  })

  it('não aparece fora do app de Mac', async () => {
    Reflect.deleteProperty(window, '__TAURI_INTERNALS__')
    const song = await seedSong('Aquarela')
    renderAppAt(`/musica/${song.id}`)
    await screen.findByRole('heading', { name: 'Aquarela' })
    expect((await openSongMoreMenu()).queryByRole('menuitem', { name: 'Flutuar sobre outros apps' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Seguir Logic' })).not.toBeInTheDocument()
  })
})
