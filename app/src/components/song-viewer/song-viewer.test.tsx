import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { readPreference, updatePreference } from '../../database/preferences-repository'
import { openSongMoreMenu, openSongSettings } from '../../test/song-viewer-actions'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedSong } from '../../test/seed-setlist'

async function openSongAt(content = '[Intro]\nG  C\n\n[Verso]\nAm  G\nNuma folha qualquer', originalKey = 'G') {
  const song = await seedSong('Aquarela', originalKey, content)
  renderAppAt(`/musica/${song.id}`)
  await screen.findByRole('heading', { name: 'Aquarela' })
  return song
}

async function openChordPopover(chord: string) {
  await userEvent.click(within(screen.getByTestId('song-sheet')).getAllByRole('button', { name: chord })[0])
  return screen.findByRole('dialog', { name: `Acorde ${chord}` })
}

describe('Viewer da música', () => {
  beforeEach(resetDatabase)

  it('tocar num acorde mostra o diagrama, que fecha com Esc ou tocando fora', async () => {
    await openSongAt()
    const popover = await openChordPopover('G')
    expect(within(popover).getByRole('img', { name: 'Diagrama de G no violão' })).toBeInTheDocument()
    fireEvent.pointerDown(popover)
    fireEvent.keyDown(document, { key: 'a' })
    expect(screen.getByRole('dialog', { name: 'Acorde G' })).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: 'Acorde G' })).not.toBeInTheDocument()
    await openChordPopover('Am')
    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('dialog', { name: 'Acorde Am' })).not.toBeInTheDocument()
  })

  it('no celular, abre as notas da música numa folha', async () => {
    await openSongAt()
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: 'Notas' }))
    const sheet = await screen.findByRole('dialog', { name: 'Notas' })
    expect(await within(sheet).findByRole('textbox', { name: 'Notas da música' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Notas' })).not.toBeInTheDocument()
  })

  it('no celular, a barra de ajustes some ao rolar para baixo e volta ao rolar para cima', async () => {
    await openSongAt()
    const container = document.querySelector<HTMLElement>('[data-scroll-container]') as HTMLElement
    const toolbar = screen.getByTestId('song-toolbar')
    container.scrollTop = 400
    fireEvent.scroll(container)
    await waitFor(() => expect(toolbar).toHaveClass('max-md:-translate-y-full'))
    container.scrollTop = 396
    fireEvent.scroll(container)
    expect(toolbar).toHaveClass('max-md:-translate-y-full')
    container.scrollTop = 300
    fireEvent.scroll(container)
    await waitFor(() => expect(toolbar).not.toHaveClass('max-md:-translate-y-full'))
  })

  it('o painel de detalhes liga e desliga pelo menu da música', async () => {
    await openSongAt()
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitemcheckbox', { name: 'Painel de detalhes' }))
    expect(localStorage.getItem('cifrando:inspector-visible')).toBe('false')
    expect((await openSongMoreMenu()).getByRole('menuitemcheckbox', { name: 'Painel de detalhes' })).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Painel de detalhes' }))
    expect(localStorage.getItem('cifrando:inspector-visible')).toBe('true')
  })

  it('a velocidade da rolagem para nos limites', async () => {
    const song = await openSongAt()
    expect(screen.queryByRole('group', { name: 'Vel.' })).not.toBeInTheDocument()
    const container = document.querySelector('[data-scroll-container]') as HTMLElement
    Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 100_000 })
    Object.defineProperty(container, 'clientHeight', { configurable: true, value: 500 })
    await userEvent.click(screen.getByRole('button', { name: 'Rolagem' }))
    const speed = screen.getByRole('group', { name: 'Vel.' })
    await userEvent.click(within(speed).getByRole('button', { name: 'Rolar mais devagar' }))
    await userEvent.click(within(speed).getByRole('button', { name: 'Rolar mais devagar' }))
    expect(await within(speed).findByText('0.5×')).toBeInTheDocument()
    for (let step = 0; step < 5; step += 1) await userEvent.click(within(speed).getByRole('button', { name: 'Rolar mais rápido' }))
    expect(await within(speed).findByText('2.5×')).toBeInTheDocument()
    expect(await readPreference(song.id)).toMatchObject({ scrollSpeed: 2.5 })
    await userEvent.click(screen.getByRole('button', { name: 'Rolagem' }))
    expect(screen.queryByRole('group', { name: 'Vel.' })).not.toBeInTheDocument()
  })

  it('as seções viram atalhos que levam até elas', async () => {
    await openSongAt()
    const sections = screen.getByRole('navigation', { name: 'Seções' })
    await userEvent.click(within(sections).getByRole('button', { name: 'Verso' }))
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' })
  })

  it('ajusta capo e tamanho da letra pelos ajustes da cifra', async () => {
    const song = await openSongAt()
    const settings = await openSongSettings()
    await userEvent.click(settings.getByRole('button', { name: 'Capo uma casa acima' }))
    await userEvent.click(settings.getByRole('button', { name: 'Capo uma casa abaixo' }))
    await userEvent.click(settings.getByRole('button', { name: 'Letra maior' }))
    await userEvent.click(settings.getByRole('button', { name: 'Letra maior' }))
    await userEvent.click(settings.getByRole('button', { name: 'Letra menor' }))
    await expect.poll(() => readPreference(song.id)).toMatchObject({ capo: 0, fontSize: 16 })
  })

  it('sem tom original, mostra o deslocamento e traços no lugar do tom', async () => {
    const song = await seedSong('Sem tom', '', 'G  C\nletra')
    await updatePreference(song.id, { capo: 1, transposeOffset: -1 })
    renderAppAt(`/musica/${song.id}`)
    expect(await screen.findByRole('button', { name: 'Ajustes da cifra' })).toHaveTextContent('-1 · capo 1')
    const settings = await openSongSettings()
    expect(settings.queryByText(/^Original:/)).not.toBeInTheDocument()
    expect(settings.getByText('Formas de —')).toBeInTheDocument()
    await userEvent.click(settings.getByRole('button', { name: 'Meio tom abaixo' }))
    expect(await settings.findByText('-2', { selector: 'output' })).toBeInTheDocument()
  })
})
