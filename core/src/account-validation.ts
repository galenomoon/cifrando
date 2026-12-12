export type RegistrationInput = {
  email: string
  username: string
  artistName: string
  password: string
}

export type AccountProfileInput = Omit<RegistrationInput, 'password'>

export type PasswordChangeInput = {
  currentPassword: string
  newPassword: string
}

export type LoginInput = {
  email: string
  password: string
}

export type FieldErrors<Field extends string> = Partial<Record<Field, string>>

export const MINIMUM_PASSWORD_LENGTH = 8
const USERNAME_RE = /^[a-z0-9_.]{3,30}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function normalizeUsername(username: string) {
  return username.trim().replace(/^@/, '').toLowerCase()
}

function validateEmail(email: string): string | undefined {
  const normalizedEmail = normalizeEmail(email)
  if (!normalizedEmail) return 'Informe seu email: é com ele que você entra nos outros aparelhos'
  if (!EMAIL_RE.test(normalizedEmail)) return 'Este email parece incompleto: confira o @ e o domínio (ex.: nome@exemplo.com)'
  return undefined
}

function validateUsername(username: string): string | undefined {
  const normalizedUsername = normalizeUsername(username)
  if (!normalizedUsername) return 'Escolha um nome de usuário: é por ele que amigos convidam você para repertórios'
  if (normalizedUsername.length < 3) return 'O nome de usuário precisa ter pelo menos 3 caracteres'
  if (normalizedUsername.length > 30) return 'O nome de usuário pode ter no máximo 30 caracteres'
  if (!USERNAME_RE.test(normalizedUsername)) return 'Use só letras minúsculas sem acento, números, ponto ou _ no nome de usuário'
  return undefined
}

function validateArtistName(artistName: string): string | undefined {
  if (!artistName.trim()) return 'Informe o nome que aparece nas suas composições'
  return undefined
}

function validateNewPassword(password: string): string | undefined {
  if (password.length < MINIMUM_PASSWORD_LENGTH) return `A senha precisa ter pelo menos ${MINIMUM_PASSWORD_LENGTH} caracteres`
  return undefined
}

function removeEmptyErrors<Field extends string>(errors: Record<Field, string | undefined>): FieldErrors<Field> {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message !== undefined)) as FieldErrors<Field>
}

export function validateAccountProfile(input: AccountProfileInput): FieldErrors<keyof AccountProfileInput> {
  return removeEmptyErrors({
    email: validateEmail(input.email),
    username: validateUsername(input.username),
    artistName: validateArtistName(input.artistName),
  })
}

export function validateRegistration(input: RegistrationInput): FieldErrors<keyof RegistrationInput> {
  return {
    ...validateAccountProfile(input),
    ...removeEmptyErrors({ password: validateNewPassword(input.password) }),
  }
}

export function validatePasswordChange(input: PasswordChangeInput): FieldErrors<keyof PasswordChangeInput> {
  return removeEmptyErrors({
    currentPassword: input.currentPassword ? undefined : 'Informe a senha atual para confirmar que é você',
    newPassword: validateNewPassword(input.newPassword),
  })
}

export function validateLogin(input: LoginInput): FieldErrors<keyof LoginInput> {
  return removeEmptyErrors({
    email: validateEmail(input.email),
    password: input.password ? undefined : 'Informe sua senha',
  })
}

export function hasFieldErrors(errors: FieldErrors<string>): boolean {
  return Object.keys(errors).length > 0
}
