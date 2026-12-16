import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedSharedSetlist } from '../../test/seed-shared-setlist'
import { openSongMoreMenu } from '../../test/song-viewer-actions'

describe('Menu de leitura de uma música que não está na biblioteca', () => {
  beforeEach(async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('sem rede'))))
    await resetDatabase()
  })
  afterEach(() => vi.unstubAllGlobals())

  it('oferece só as opções de leitura, e as notas abrem numa folha', async () => {
    await seedSharedSetlist('viewer')
    renderAppAt('/repertorios/sarau/musica/item-luar')
    await screen.findByRole('heading', { name: 'Luar de Quintal' })
    const menu = await openSongMoreMenu()
    expect(menu.queryByRole('menuitem', { name: 'Remover da biblioteca' })).not.toBeInTheDocument()
    expect(menu.getByRole('menuitemcheckbox', { name: 'Modo letra' })).toBeInTheDocument()
    await userEvent.click(menu.getByRole('menuitem', { name: 'Notas' }))
    expect(await screen.findByRole('dialog', { name: 'Notas' })).toBeInTheDocument()
  })
})
