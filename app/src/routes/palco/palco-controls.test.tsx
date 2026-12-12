import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { updatePreference } from '../../database/preferences-repository'
import { addBreakToSetlist, addSongToSetlist, createSetlist, listSetlistItems, updateSetlistItem } from '../../database/setlists-repository'
import { readLyricsMode, toggleLyricsMode } from '../../stores/lyrics-mode-store'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedShow, seedSong } from '../../test/seed-setlist'

const STAGE_WIDTH = 1000

function readCurrentSlide() {
  return screen.getByRole('region', { name: 'Música atual' })
}

async function findStageArea() {
  const slide = await screen.findByRole('region', { name: 'Música atual' })
  return slide.parentElement!.parentElement!
}

function swipe(stageArea: HTMLElement, from: { x: number; y: number }, to: { x: number; y: number }) {
  fireEvent.pointerDown(stageArea, { clientX: from.x, clientY: from.y })
  fireEvent.pointerUp(stageArea, { clientX: to.x, clientY: to.y })
}

function tapAt(stageArea: HTMLElement, x: number) {
  swipe(stageArea, { x, y: 300 }, { x, y: 300 })
}

async function seedEncoreShow() {
  const setlist = await createSetlist('Sarau')
  const keyless = await seedSong('Sem Tom', '', 'C  G\nletra sem tom')
  const opener = await seedSong('Abertura', 'G', 'G  D\nabertura')
  await addSongToSetlist(setlist.id, opener.id)
  await addSongToSetlist(setlist.id, keyless.id)
  await addBreakToSetlist(setlist.id, 'Bis')
  const [openerItem, keylessItem] = await listSetlistItems(setlist.id)
  await updateSetlistItem(openerItem.id, { note: 'entrada lenta' })
  await updateSetlistItem(keylessItem.id, { note: 'sem bateria' })
  return { setlist, opener }
}

describe('Controles do palco', () => {
  beforeEach(async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, STAGE_WIDTH, 600))
    await resetDatabase()
  })

  afterEach(() => {
    Reflect.deleteProperty(document, 'fullscreenElement')
    Reflect.deleteProperty(document, 'exitFullscreen')
    if (readLyricsMode()) toggleLyricsMode()
    vi.restoreAllMocks()
  })

  it('repertório que não existe ou está vazio oferece voltar, saindo da tela cheia', async () => {
    const exitFullscreen = vi.fn().mockRejectedValue(new Error('já saiu'))
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: document.body })
    Object.defineProperty(document, 'exitFullscreen', { configurable: true, value: exitFullscreen })
    const router = renderAppAt('/palco/nao-existe/0')
    await screen.findByText('Este repertório não tem músicas para tocar.')
    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }))
    await expect.poll(() => router.state.location.pathname).toBe('/repertorios/nao-existe')
    expect(exitFullscreen).toHaveBeenCalled()

    const emptySetlist = await createSetlist('Vazio')
    renderAppAt(`/palco/${emptySetlist.id}/0`)
    expect(await screen.findByText('Este repertório não tem músicas para tocar.')).toBeInTheDocument()
  })

  it('posição inválida no endereço abre na primeira, e passar do fim para na última', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/abc`)
    expect(await within(await screen.findByRole('region', { name: 'Música atual' })).findByText('Primeira')).toBeInTheDocument()
    await userEvent.keyboard('{ArrowLeft}a')
    expect(within(readCurrentSlide()).getByText('Primeira')).toBeInTheDocument()
    await userEvent.keyboard('{End}{ArrowUp}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(await within(readCurrentSlide()).findByText('Terceira')).toBeInTheDocument()
  })

  it('arrastar e tocar nas bordas passam de música; no meio ou rolando, não', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/0`)
    const stageArea = await findStageArea()
    fireEvent.pointerUp(stageArea, { clientX: 900, clientY: 300 })
    tapAt(stageArea, STAGE_WIDTH / 2)
    swipe(stageArea, { x: 500, y: 100 }, { x: 505, y: 400 })
    expect(within(readCurrentSlide()).getByText('Primeira')).toBeInTheDocument()
    swipe(stageArea, { x: 600, y: 300 }, { x: 400, y: 310 })
    expect(await within(readCurrentSlide()).findByText('Segunda')).toBeInTheDocument()
    swipe(stageArea, { x: 400, y: 300 }, { x: 600, y: 310 })
    expect(await within(readCurrentSlide()).findByText('Primeira')).toBeInTheDocument()
    tapAt(stageArea, 900)
    expect(await within(readCurrentSlide()).findByText('Segunda')).toBeInTheDocument()
    tapAt(stageArea, 100)
    expect(await within(readCurrentSlide()).findByText('Primeira')).toBeInTheDocument()
  })

  it('no intervalo, um toque em qualquer lugar segue; com painel aberto, o toque só fecha o painel', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/2`)
    const stageArea = await findStageArea()
    expect(within(readCurrentSlide()).getByText('Set 2')).toBeInTheDocument()
    expect(screen.getByText('—/3')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ajustes do palco' }))
    expect(screen.queryByRole('button', { name: 'Subir o tom neste show' })).not.toBeInTheDocument()
    tapAt(stageArea, STAGE_WIDTH / 2)
    expect(screen.queryByRole('menu', { name: 'Ajustes do palco' })).not.toBeInTheDocument()
    expect(within(readCurrentSlide()).getByText('Set 2')).toBeInTheDocument()
    tapAt(stageArea, STAGE_WIDTH / 2)
    expect(await within(readCurrentSlide()).findByText('Terceira')).toBeInTheDocument()
  })

  it('os botões de lista e ajustes abrem e fecham os painéis', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/0`)
    const listButton = await screen.findByRole('button', { name: 'Lista do show' })
    await userEvent.click(listButton)
    expect(screen.getByRole('dialog', { name: 'Lista do show' })).toBeInTheDocument()
    await userEvent.click(listButton)
    expect(screen.queryByRole('dialog', { name: 'Lista do show' })).not.toBeInTheDocument()
    await userEvent.click(listButton)
    await userEvent.click(screen.getByRole('button', { name: 'Fechar lista' }))
    expect(screen.queryByRole('dialog', { name: 'Lista do show' })).not.toBeInTheDocument()
    const settingsButton = screen.getByRole('button', { name: 'Ajustes do palco' })
    await userEvent.click(settingsButton)
    expect(screen.getByRole('menu', { name: 'Ajustes do palco' })).toBeInTheDocument()
    await userEvent.click(settingsButton)
    expect(screen.queryByRole('menu', { name: 'Ajustes do palco' })).not.toBeInTheDocument()
  })

  it('ajusta tamanho da letra, tom, modo letra e sai do palco pelos ajustes', async () => {
    const { setlist } = await seedShow()
    const router = renderAppAt(`/palco/${setlist.id}/0`)
    await userEvent.click(await screen.findByRole('button', { name: 'Ajustes do palco' }))
    const sizeStepper = screen.getByRole('group', { name: 'Tamanho' })
    expect(sizeStepper).toHaveTextContent('da música')
    await userEvent.click(screen.getByRole('button', { name: 'Letra maior' }))
    expect(sizeStepper).toHaveTextContent('+2')
    await userEvent.click(screen.getByRole('button', { name: 'Letra menor' }))
    await userEvent.click(screen.getByRole('button', { name: 'Letra menor' }))
    expect(sizeStepper).toHaveTextContent('-2')
    await userEvent.click(screen.getByRole('button', { name: 'Baixar o tom neste show' }))
    await expect.poll(async () => (await listSetlistItems(setlist.id))[0].transposeOverride).toBe(-1)
    const lyricsModeItem = screen.getByRole('menuitemcheckbox', { name: /Modo letra/ })
    expect(lyricsModeItem).toHaveTextContent('Desligado')
    await userEvent.click(lyricsModeItem)
    expect(lyricsModeItem).toHaveAttribute('aria-checked', 'true')
    expect(lyricsModeItem).toHaveTextContent('Ligado')
    await userEvent.click(screen.getByRole('button', { name: 'Sair do palco' }))
    await expect.poll(() => router.state.location.pathname).toBe(`/repertorios/${setlist.id}`)
  })

  it('mostra recados, capo, música sem tom e o bis no fim do repertório', async () => {
    const { setlist, opener } = await seedEncoreShow()
    await updatePreference(opener.id, { capo: 2 })
    renderAppAt(`/palco/${setlist.id}/0`)
    expect(await within(await screen.findByRole('region', { name: 'Música atual' })).findByText(/capo 2/)).toBeInTheDocument()
    expect(screen.getByTestId('stage-upcoming')).toHaveTextContent('entrada lenta · Próxima: Sem Tom · sem bateria')
    expect(screen.getByTestId('stage-upcoming')).not.toHaveTextContent('(')
    await userEvent.keyboard('{ArrowRight}')
    expect(await within(readCurrentSlide()).findByText('Sem Tom')).toBeInTheDocument()
    expect(screen.getByTestId('stage-upcoming')).toHaveTextContent(/^sem bateria · Bis$/)
    await userEvent.click(screen.getByRole('button', { name: 'Ajustes do palco' }))
    expect(screen.getByRole('group', { name: 'Tom neste show' })).toHaveTextContent('0')
  })

  it('cifra maior que a tela pode rolar sozinha e pausar', async () => {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(10_000)
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/0`)
    const autoScrollButton = await screen.findByRole('button', { name: 'Rolar sozinho' })
    await userEvent.click(autoScrollButton)
    expect(autoScrollButton).toHaveAccessibleName('Pausar rolagem')
    expect(autoScrollButton).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(autoScrollButton)
    expect(autoScrollButton).toHaveAccessibleName('Rolar sozinho')
    await userEvent.click(autoScrollButton)
    fireEvent.wheel(within(readCurrentSlide()).getByTestId('stage-sheet'))
    expect(autoScrollButton).toHaveAccessibleName('Rolar sozinho')
  })

  it('tocar num acorde no palco não abre nada nem muda de música', async () => {
    const { setlist } = await seedShow()
    renderAppAt(`/palco/${setlist.id}/0`)
    await userEvent.click(await within(await screen.findByRole('region', { name: 'Música atual' })).findByRole('button', { name: 'D' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(within(readCurrentSlide()).getByText('Primeira')).toBeInTheDocument()
  })
})
