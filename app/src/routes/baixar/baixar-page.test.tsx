import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderAppAt } from '../../test/render-app-at'

describe('Página de download', () => {
  it('mostra as funcionalidades e um botão de download para cada plataforma', async () => {
    renderAppAt('/baixar')
    expect(await screen.findByRole('heading', { name: /prontos para o palco/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Modo Palco' })).toBeInTheDocument()
    expect(within(screen.getByRole('article', { name: 'Android' })).getByRole('link', { name: 'Baixar .apk' })).toHaveAttribute(
      'href',
      'https://github.com/galenomoon/cifrando-releases/releases/latest/download/cifrando.apk',
    )
    expect(within(screen.getByRole('article', { name: 'Mac' })).getByRole('link', { name: 'Baixar .dmg' })).toHaveAttribute(
      'href',
      'https://github.com/galenomoon/cifrando-mac-releases/releases/latest/download/cifrando.dmg',
    )
    expect(within(screen.getByRole('article', { name: 'Windows' })).getByRole('link', { name: 'Baixar .exe' })).toHaveAttribute(
      'href',
      'https://github.com/galenomoon/cifrando-windows-releases/releases/latest/download/cifrando.exe',
    )
    expect(within(screen.getByRole('article', { name: 'Navegador' })).getByRole('link', { name: 'Abrir agora' })).toHaveAttribute('href', '/')
  })
})
