import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderAppAt } from '../test/render-app-at'

const IPHONE_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'

describe('Aviso para instalar no iPhone', () => {
  afterEach(() => vi.restoreAllMocks())

  it('não aparece fora do iPhone e do iPad', async () => {
    renderAppAt('/')
    expect(await screen.findByRole('navigation', { name: 'Abas' })).toBeInTheDocument()
    expect(screen.queryByRole('complementary', { name: 'Instalar no iPhone' })).not.toBeInTheDocument()
  })

  it('ensina a adicionar à tela de início e some de vez depois de fechado', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE_SAFARI)
    renderAppAt('/')
    const banner = await screen.findByRole('complementary', { name: 'Instalar no iPhone' })
    expect(banner).toHaveTextContent('Adicionar à Tela de Início')
    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso de instalação' }))
    expect(screen.queryByRole('complementary', { name: 'Instalar no iPhone' })).not.toBeInTheDocument()
    expect(localStorage.getItem('cifrando:ios-install-banner-dismissed')).toBe('true')
  })
})
