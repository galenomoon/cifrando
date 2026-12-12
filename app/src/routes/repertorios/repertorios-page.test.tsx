import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { addSongToSetlist, createSetlist, updateSetlist } from '../../database/setlists-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedShow, seedSong } from '../../test/seed-setlist'
import { formatEventDate } from '../../utils/format-event-date'

describe('Lista de repertórios', () => {
  beforeEach(resetDatabase)

  it('convida a criar o primeiro repertório', async () => {
    renderAppAt('/repertorios')
    expect(await screen.findByText('Nenhum repertório ainda')).toBeInTheDocument()
  })

  it('mostra data, contagem e as primeiras músicas de cada repertório', async () => {
    const { setlist } = await seedShow()
    await updateSetlist(setlist.id, { eventDate: '2026-12-25' })
    for (const title of ['Quarta', 'Quinta']) await addSongToSetlist(setlist.id, (await seedSong(title)).id)
    await createSetlist('Ensaio')
    renderAppAt('/repertorios')
    const page = within(await screen.findByRole('main'))
    const show = await page.findByRole('link', { name: /Bar do Zé/ })
    expect(within(show).getByText(formatEventDate('2026-12-25'))).toBeInTheDocument()
    expect(within(show).getAllByRole('listitem').map(item => item.textContent)).toEqual(['Primeira', 'Segunda', 'Terceira', 'Quarta', '+ 1'])
    const rehearsal = page.getByRole('link', { name: /Ensaio/ })
    expect(within(rehearsal).getByText('sem data')).toBeInTheDocument()
    expect(within(rehearsal).queryByRole('list')).not.toBeInTheDocument()
  })
})
