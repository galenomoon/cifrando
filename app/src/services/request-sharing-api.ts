import { readSession } from '../database/meta-repository'
import { requestApi } from './request-api'
import { SharingRequestError } from './sharing-request-error'

const SIGNED_OUT_MESSAGE = 'Entre na sua conta para compartilhar'

export async function requestSharingApi(path: string, method: string, body?: unknown) {
  const session = await readSession()
  if (!session) throw new SharingRequestError(SIGNED_OUT_MESSAGE)
  const response = await requestApi(path, { method, body, token: session.token })
  if (response.ok) return response
  const errorBody = await response.json().catch(() => ({}))
  throw new SharingRequestError(errorBody.error ?? 'Não deu para completar agora. Tente de novo em instantes.')
}
