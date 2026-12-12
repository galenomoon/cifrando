import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { OfflineError } from '../../../services/offline-error'
import { readCurrentToast } from '../../../stores/toast-store'
import { ProfileSettingsForm } from './profile-settings-form'

const api = vi.hoisted(() => ({ updateAccountProfile: vi.fn() }))

vi.mock('../../../services/account-settings-api', () => ({ updateAccountProfile: api.updateAccountProfile }))

const GALENO = { id: 'galeno', email: 'galeno@exemplo.com', username: 'galeno', artistName: 'Galeno' }

async function renameAndSave() {
  await userEvent.clear(screen.getByLabelText('Nome artístico'))
  await userEvent.type(screen.getByLabelText('Nome artístico'), 'Galeno Moon')
  await userEvent.click(screen.getByRole('button', { name: 'Salvar perfil' }))
}

describe('Dados do perfil', () => {
  it('começa com os dados da conta e salva as mudanças', async () => {
    api.updateAccountProfile.mockResolvedValue(undefined)
    render(<ProfileSettingsForm user={GALENO} />)
    expect(screen.getByLabelText('Nome de usuário')).toHaveValue('galeno')
    expect(screen.getByLabelText('Email')).toHaveValue('galeno@exemplo.com')
    await renameAndSave()
    expect(api.updateAccountProfile).toHaveBeenCalledWith({ artistName: 'Galeno Moon', username: 'galeno', email: 'galeno@exemplo.com' })
    expect(readCurrentToast()?.message).toBe('Perfil salvo')
  })

  it('explica que os dados só mudam com internet', async () => {
    api.updateAccountProfile.mockRejectedValue(new OfflineError())
    render(<ProfileSettingsForm user={GALENO} />)
    await renameAndSave()
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão: seus dados de conta só mudam com internet')
  })

  it('mostra que está salvando enquanto espera', async () => {
    api.updateAccountProfile.mockReturnValue(new Promise(() => undefined))
    render(<ProfileSettingsForm user={GALENO} />)
    await renameAndSave()
    expect(screen.getByRole('button', { name: 'Salvando…' })).toBeDisabled()
  })
})
