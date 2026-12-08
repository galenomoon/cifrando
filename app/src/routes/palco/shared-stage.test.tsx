import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedSharedSetlist } from '../../test/seed-shared-setlist'

describe('Palco de repertório compartilhado', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('quem só lê não vê o ajuste de tom do show, mas ajusta o tamanho', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await seedSharedSetlist('viewer')
    renderAppAt('/palco/sarau/0')
    await userEvent.click(await screen.findByRole('button', { name: 'Ajustes do palco' }))
    expect(screen.queryByRole('button', { name: 'Subir o tom neste show' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Letra maior' })).toBeInTheDocument()
  })
})
