import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderAppAt } from '../test/render-app-at'

function stubReload() {
  const reload = vi.fn()
  vi.spyOn(window, 'location', 'get').mockReturnValue({ ...window.location, reload })
  return reload
}

describe('Página que não existe', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    Object.defineProperty(navigator, 'serviceWorker', { value: undefined, configurable: true })
  })

  it('explica e recarrega buscando a versão mais nova do app', async () => {
    const update = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'serviceWorker', { value: { getRegistration: vi.fn().mockResolvedValue({ update }) }, configurable: true })
    const reload = stubReload()
    renderAppAt('/pagina-que-nao-existe/123')
    await userEvent.click(await screen.findByRole('button', { name: 'Recarregar' }))
    expect(screen.getByText('Não deu para abrir esta página')).toBeInTheDocument()
    expect(update).toHaveBeenCalled()
    expect(reload).toHaveBeenCalled()
  })

  it('recarrega mesmo sem service worker ou quando ele falha', async () => {
    const reload = stubReload()
    renderAppAt('/outra-que-nao-existe')
    await userEvent.click(await screen.findByRole('button', { name: 'Recarregar' }))
    expect(reload).toHaveBeenCalledTimes(1)
    Object.defineProperty(navigator, 'serviceWorker', { value: { getRegistration: vi.fn().mockRejectedValue(new Error('sem acesso')) }, configurable: true })
    await userEvent.click(screen.getByRole('button', { name: 'Recarregar' }))
    expect(reload).toHaveBeenCalledTimes(2)
    Object.defineProperty(navigator, 'serviceWorker', { value: { getRegistration: vi.fn().mockResolvedValue({ update: vi.fn().mockRejectedValue(new Error('offline')) }) }, configurable: true })
    await userEvent.click(screen.getByRole('button', { name: 'Recarregar' }))
    expect(reload).toHaveBeenCalledTimes(3)
  })
})
