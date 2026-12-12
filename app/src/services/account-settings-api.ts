import type { AccountProfileInput, PasswordChangeInput } from '@cifrando/core'
import { readSession, updateSessionUser } from '../database/meta-repository'
import { AccountRequestError } from './account-request-error'
import { requestApi } from './request-api'

const SIGNED_OUT_MESSAGE = 'Entre na sua conta para mudar seus dados'

async function sendAccountRequest(path: string, method: string, body: unknown, failureMessage: string) {
  const session = await readSession()
  if (!session) throw new AccountRequestError(SIGNED_OUT_MESSAGE)
  const response = await requestApi(path, { method, body, token: session.token })
  if (response.status === 204) return {}
  const responseBody = await response.json().catch(() => ({}))
  if (!response.ok) throw new AccountRequestError(responseBody.error ?? failureMessage, responseBody.fieldErrors)
  return responseBody
}

export async function updateAccountProfile(input: AccountProfileInput) {
  const { user } = await sendAccountRequest('/api/account', 'PATCH', input, 'Não deu para salvar seu perfil agora. Tente de novo em instantes.')
  await updateSessionUser({ artistName: user.artistName, username: user.username, email: user.email })
}

export async function changeAccountPassword(input: PasswordChangeInput) {
  await sendAccountRequest('/api/account/password', 'PUT', input, 'Não deu para trocar a senha agora. Tente de novo em instantes.')
}
