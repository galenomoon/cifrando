import { act, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { database } from '../database/cifrando-database'
import { listSetlistItems } from '../database/setlists-repository'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'

function readStatusBar() {
  return screen.getByRole('contentinfo')
}

describe('Música aberta na barra de status', () => {
  beforeEach(resetDatabase)

  it('mostra os controles da música do show aberta', async () => {
    const { setlist } = await seedShow()
    const [first] = await listSetlistItems(setlist.id)
    renderAppAt(`/repertorios/${setlist.id}/musica/${first.id}`)
    expect(await screen.findByRole('button', { name: /^Tom do show/ }, { timeout: 5000 })).toBeInTheDocument()
  })

  it('não mostra controles num intervalo, num item sumido ou numa música que saiu da biblioteca', async () => {
    const { setlist, songs } = await seedShow()
    const items = await listSetlistItems(setlist.id)
    const pause = items.find(item => item.kind === 'break')!
    await database.songs.delete(songs[0].id)
    const router = renderAppAt(`/repertorios/${setlist.id}`)
    for (const itemId of [pause.id, 'sumiu', items[0].id]) {
      await act(() => router.navigate(`/repertorios/${setlist.id}/musica/${itemId}`))
      await act(() => new Promise(resolve => setTimeout(resolve, 50)))
      expect(readStatusBar()).not.toHaveTextContent(/Capo/)
    }
  })
})
