import type { LoginInput, RegistrationInput, SyncRequest, SyncResponse } from '@cifrando/core'
import type { AccountSession } from './account-session'
import { AccountRequestError } from './account-request-error'
import { requestApi } from './request-api'

async function readAccountResponse(response: Response): Promise<AccountSession> {
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new AccountRequestError(body.error ?? 'Não deu para entrar agora. Tente de novo em instantes.', body.fieldErrors)
  return { token: body.token, user: body.user }
}

export async function registerAccount(input: RegistrationInput) {
  return readAccountResponse(await requestApi('/api/auth/register', { method: 'POST', body: input }))
}

export async function loginAccount(input: LoginInput) {
  return readAccountResponse(await requestApi('/api/auth/login', { method: 'POST', body: input }))
}

export async function logoutAccount(token: string) {
  await requestApi('/api/auth/logout', { method: 'POST', token }).catch(() => undefined)
}

export async function postSync(token: string, request: SyncRequest): Promise<SyncResponse> {
  const response = await requestApi('/api/sync', { method: 'POST', body: request, token })
  if (!response.ok) throw new Error(`O servidor recusou o sync com erro ${response.status}`)
  return response.json()
}
