import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { changeThemePreference, readThemePreference } from '../../../stores/theme-preference-store'
import { renderAppAt } from '../../../test/render-app-at'

describe('Tema nos ajustes', () => {
  afterEach(() => changeThemePreference('system'))

  it('começa seguindo o sistema e troca para claro ou escuro', async () => {
    renderAppAt('/ajustes')
    const themeChoice = within(await screen.findByRole('radiogroup', { name: 'Tema' }))
    expect(themeChoice.getByRole('radio', { name: 'Sistema' })).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(themeChoice.getByRole('radio', { name: 'Claro' }))
    expect(readThemePreference()).toBe('light')
    expect(themeChoice.getByRole('radio', { name: 'Claro' })).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(themeChoice.getByRole('radio', { name: 'Escuro' }))
    expect(readThemePreference()).toBe('dark')
  })
})
