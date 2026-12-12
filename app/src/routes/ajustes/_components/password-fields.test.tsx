import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AccountRequestError } from '../../../services/account-request-error'
import { OfflineError } from '../../../services/offline-error'
import { PasswordFields } from './password-fields'

const api = vi.hoisted(() => ({ changeAccountPassword: vi.fn() }))

vi.mock('../../../services/account-settings-api', () => ({ changeAccountPassword: api.changeAccountPassword }))

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Senha atual'), 'antiga123')
  await userEvent.type(screen.getByLabelText('Nova senha'), 'nova12345')
  await userEvent.click(screen.getByRole('button', { name: 'Trocar senha' }))
}

describe('Trocar senha', () => {
  it('troca a senha e avisa', async () => {
    api.changeAccountPassword.mockResolvedValue(undefined)
    const onChanged = vi.fn()
    render(<PasswordFields onChanged={onChanged} />)
    await fillAndSubmit()
    expect(api.changeAccountPassword).toHaveBeenCalledWith({ currentPassword: 'antiga123', newPassword: 'nova12345' })
    expect(onChanged).toHaveBeenCalled()
  })

  it('explica que a senha só muda com internet', async () => {
    api.changeAccountPassword.mockRejectedValue(new OfflineError())
    render(<PasswordFields onChanged={vi.fn()} />)
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão: a senha só muda com internet')
  })

  it('mostra no campo quando a senha atual não confere', async () => {
    api.changeAccountPassword.mockRejectedValue(new AccountRequestError('Senha atual errada', { currentPassword: 'A senha atual não confere' }))
    render(<PasswordFields onChanged={vi.fn()} />)
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('A senha atual não confere')
  })

  it('mostra que está trocando enquanto espera', async () => {
    api.changeAccountPassword.mockReturnValue(new Promise(() => undefined))
    render(<PasswordFields onChanged={vi.fn()} />)
    await fillAndSubmit()
    expect(screen.getByRole('button', { name: 'Trocando…' })).toBeDisabled()
  })
})
