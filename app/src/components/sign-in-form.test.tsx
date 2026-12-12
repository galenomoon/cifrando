import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AccountRequestError } from '../services/account-request-error'
import { OfflineError } from '../services/offline-error'
import { SignInForm } from './sign-in-form'

const actions = vi.hoisted(() => ({ signIn: vi.fn() }))

vi.mock('../services/account-actions', () => ({ signIn: actions.signIn }))

function renderForm() {
  const onSignedIn = vi.fn()
  render(<SignInForm onSignedIn={onSignedIn} />)
  return onSignedIn
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Email'), 'ana@exemplo.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('Entrar', () => {
  beforeEach(() => {
    actions.signIn.mockReset()
  })

  it('só explica um campo depois que a pessoa sai dele', async () => {
    renderForm()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await userEvent.click(screen.getByLabelText('Email'))
    await userEvent.tab()
    expect(screen.getByRole('alert')).toHaveTextContent('Informe seu email: é com ele que você entra nos outros aparelhos')
  })

  it('não envia com campos errados e explica todos', async () => {
    renderForm()
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(screen.getAllByRole('alert').map(alert => alert.textContent)).toEqual(['Informe seu email: é com ele que você entra nos outros aparelhos', 'Informe sua senha'])
    expect(actions.signIn).not.toHaveBeenCalled()
  })

  it('mostra que está entrando e avisa quando terminou', async () => {
    let finishSignIn: () => void = () => undefined
    actions.signIn.mockReturnValue(new Promise<void>(resolve => (finishSignIn = resolve)))
    const onSignedIn = renderForm()
    await fillAndSubmit()
    expect(screen.getByRole('button', { name: 'Entrando…' })).toBeDisabled()
    expect(actions.signIn).toHaveBeenCalledWith({ email: 'ana@exemplo.com', password: 'segredo123' })
    await act(async () => finishSignIn())
    expect(onSignedIn).toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
  })

  it('explica quando está sem conexão', async () => {
    actions.signIn.mockRejectedValue(new OfflineError())
    renderForm()
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão. Conecte-se para entrar; o que está no aparelho continua aqui.')
  })

  it('mostra o motivo geral que o servidor devolve', async () => {
    actions.signIn.mockRejectedValue(new AccountRequestError('Email ou senha não conferem'))
    renderForm()
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou senha não conferem')
  })

  it('explica uma falha inesperada', async () => {
    actions.signIn.mockRejectedValue(new Error('boom'))
    renderForm()
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Não deu para completar agora. Tente de novo em instantes.')
  })

  it('mostra o erro de campo do servidor até a pessoa mudar o campo', async () => {
    actions.signIn.mockRejectedValue(new AccountRequestError('Senha errada', { password: 'Essa senha não confere com o email' }))
    renderForm()
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Essa senha não confere com o email')
    await userEvent.type(screen.getByLabelText('Senha'), '4')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
