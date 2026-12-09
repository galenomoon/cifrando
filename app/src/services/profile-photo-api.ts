import { readSession, saveSession } from '../database/meta-repository'
import { requestApi } from './request-api'

const SIGNED_OUT_MESSAGE = 'Entre na sua conta para mudar a foto de perfil'

async function requestProfilePhotoChange(method: 'PUT' | 'DELETE', body?: { image: string }) {
  const session = await readSession()
  if (!session) throw new Error(SIGNED_OUT_MESSAGE)
  const response = await requestApi('/api/account/avatar', { method, body, token: session.token })
  const responseBody = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(responseBody.error ?? 'Não deu para salvar a foto agora. Tente de novo em instantes.')
  await saveSession({ ...session, user: { ...session.user, avatarUrl: responseBody.avatarUrl } })
}

export function uploadProfilePhoto(imageBase64: string) {
  return requestProfilePhotoChange('PUT', { image: imageBase64 })
}

export function removeProfilePhoto() {
  return requestProfilePhotoChange('DELETE')
}
