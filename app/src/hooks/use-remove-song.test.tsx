import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { findSongById } from '../database/songs-repository'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'
import { openSongMoreMenu } from '../test/song-viewer-actions'

describe('Remover a música aberta', () => {
  beforeEach(resetDatabase)

  it('fecha só a aba dela, avisa dos repertórios e volta para a biblioteca', async () => {
    const { songs } = await seedShow()
    const router = renderAppAt(`/musica/${songs[0].id}`)
    const tabs = await screen.findByRole('navigation', { name: 'Abas abertas' }, { timeout: 5000 })
    await router.navigate(`/musica/${songs[1].id}`)
    await within(tabs).findByRole('link', { name: 'Segunda' })
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: 'Remover da biblioteca' }))
    expect(await screen.findByText('Remover da biblioteca? Ela também sai de 1 repertório.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Remover' }))
    await expect.poll(() => router.state.location.pathname).toBe('/')
    expect(await findSongById(songs[1].id)).toBeUndefined()
    expect(within(tabs).getByRole('link', { name: 'Primeira' })).toBeInTheDocument()
    expect(within(tabs).queryByRole('link', { name: 'Segunda' })).not.toBeInTheDocument()
  })
})
