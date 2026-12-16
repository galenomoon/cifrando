import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

export async function openSongSettings() {
  await userEvent.click(await screen.findByRole('button', { name: 'Ajustes da cifra' }))
  return within(await screen.findByRole('dialog', { name: 'Ajustes da cifra' }))
}

export async function closeSongSettings() {
  await userEvent.keyboard('{Escape}')
}

export async function openSongMoreMenu() {
  await userEvent.click(await screen.findByRole('button', { name: 'Mais ações da música' }))
  return within(await screen.findByRole('menu'))
}

export async function openShowKeySheet(index = 0) {
  const keyButtons = await screen.findAllByRole('button', { name: /^Tom neste show:/ })
  await userEvent.click(keyButtons[index])
  return within(await screen.findByRole('dialog', { name: 'Tom neste show' }))
}
