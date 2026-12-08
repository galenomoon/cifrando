import { describe, expect, it } from 'vitest'
import { hasFieldErrors, normalizeEmail, normalizeUsername, validateLogin, validateRegistration } from './account-validation'

const VALID_REGISTRATION = { email: 'ana@exemplo.com', username: 'ana.lima', artistName: 'Ana Lima', password: 'segredo123' }

describe('validateRegistration', () => {
  it('aceita cadastro válido', () => {
    expect(validateRegistration(VALID_REGISTRATION)).toEqual({})
  })

  it('explica cada campo vazio', () => {
    expect(validateRegistration({ email: '', username: '', artistName: ' ', password: '' })).toEqual({
      email: 'Informe seu email: é com ele que você entra nos outros aparelhos',
      username: 'Escolha um nome de usuário: é por ele que amigos convidam você para repertórios',
      artistName: 'Informe o nome que aparece nas suas composições',
      password: 'A senha precisa ter pelo menos 8 caracteres',
    })
  })

  it('explica email incompleto', () => {
    expect(validateRegistration({ ...VALID_REGISTRATION, email: 'ana@exemplo' }).email).toBe(
      'Este email parece incompleto: confira o @ e o domínio (ex.: nome@exemplo.com)',
    )
  })

  it('explica cada problema do nome de usuário', () => {
    expect(validateRegistration({ ...VALID_REGISTRATION, username: 'an' }).username).toBe('O nome de usuário precisa ter pelo menos 3 caracteres')
    expect(validateRegistration({ ...VALID_REGISTRATION, username: 'a'.repeat(31) }).username).toBe('O nome de usuário pode ter no máximo 30 caracteres')
    expect(validateRegistration({ ...VALID_REGISTRATION, username: 'joão' }).username).toBe(
      'Use só letras minúsculas sem acento, números, ponto ou _ no nome de usuário',
    )
  })

  it('aceita @ e maiúsculas no nome de usuário, normalizando', () => {
    expect(validateRegistration({ ...VALID_REGISTRATION, username: '@Ana_Lima' })).toEqual({})
    expect(normalizeUsername(' @Ana_Lima ')).toBe('ana_lima')
  })
})

describe('validateLogin', () => {
  it('pede email e senha', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Informe seu email: é com ele que você entra nos outros aparelhos',
      password: 'Informe sua senha',
    })
  })

  it('não exige tamanho mínimo de senha no login', () => {
    expect(validateLogin({ email: 'ANA@exemplo.com ', password: '123' })).toEqual({})
    expect(normalizeEmail(' ANA@exemplo.com ')).toBe('ana@exemplo.com')
  })
})

describe('hasFieldErrors', () => {
  it('diz se há algum erro', () => {
    expect(hasFieldErrors({})).toBe(false)
    expect(hasFieldErrors({ email: 'x' })).toBe(true)
  })
})
