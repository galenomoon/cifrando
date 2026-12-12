import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AccountRequestError } from '../services/account-request-error'
import { SignUpForm } from './sign-up-form'

const actions = vi.hoisted(() => ({ signUp: vi.fn() }))

vi.mock('../services/account-actions', () => ({ signUp: actions.signUp }))

const REGISTRATION = { email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima', password: 'segredo123' }

async function fillForm() {
  await userEvent.type(screen.getByLabelText('Email'), REGISTRATION.email)
  await userEvent.type(screen.getByLabelText('Nome de usuário'), REGISTRATION.username)
  await userEvent.type(screen.getByLabelText('Nome artístico'), REGISTRATION.artistName)
  await userEvent.type(screen.getByLabelText('Senha'), REGISTRATION.password)
}

describe('Criar conta', () => {
  it('cria a conta com os dados preenchidos', async () => {
    actions.signUp.mockResolvedValue(undefined)
    const onSignedUp = vi.fn()
    render(<SignUpForm onSignedUp={onSignedUp} />)
    await fillForm()
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(actions.signUp).toHaveBeenCalledWith(REGISTRATION)
    expect(onSignedUp).toHaveBeenCalled()
  })

  it('mostra o motivo geral do servidor', async () => {
    actions.signUp.mockRejectedValue(new AccountRequestError('Cadastro fechado por enquanto'))
    render(<SignUpForm onSignedUp={vi.fn()} />)
    await fillForm()
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Cadastro fechado por enquanto')
  })

  it('mostra que está criando enquanto espera o servidor', async () => {
    actions.signUp.mockReturnValue(new Promise(() => undefined))
    render(<SignUpForm onSignedUp={vi.fn()} />)
    await fillForm()
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(screen.getByRole('button', { name: 'Criando…' })).toBeDisabled()
  })
})
