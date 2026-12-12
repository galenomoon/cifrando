import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveSession } from '../database/meta-repository'
import { createComposition, createFork } from '../database/studio-repository'
import { readCurrentToast } from '../stores/toast-store'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedSong } from '../test/seed-setlist'
import { openSongMoreMenu } from '../test/song-viewer-actions'

const ANA = { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' }

describe('Editar música', () => {
  beforeEach(async () => {
    await resetDatabase()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await saveSession({ token: 't', user: ANA })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('composição própria abre direto no estúdio', async () => {
    const composition = await createComposition('Ana Lima')
    const router = renderAppAt(`/musica/${composition.id}`)
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: 'Editar' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(`/estudio/${composition.id}`))
  })

  it('com versão já criada, abre a mesma versão sem avisar de novo', async () => {
    const original = await seedSong('Aquarela')
    const fork = await createFork(original.id)
    const toastBefore = readCurrentToast()
    const router = renderAppAt(`/musica/${original.id}`)
    const menu = await openSongMoreMenu()
    await userEvent.click(await menu.findByRole('menuitem', { name: 'Editar minha versão' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(`/estudio/${fork.id}`))
    expect(readCurrentToast()).toBe(toastBefore)
    expect(screen.queryByText('Sua versão foi criada · a original continua igual')).not.toBeInTheDocument()
  })
})
