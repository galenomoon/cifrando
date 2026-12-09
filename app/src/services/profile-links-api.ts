import type { PublicProfileLink } from '@cifrando/core'
import { readSession } from '../database/meta-repository'
import { requestApi } from './request-api'

export async function saveProfileLinks(urls: string[]): Promise<PublicProfileLink[]> {
  const session = await readSession()
  if (!session) throw new Error('Entre na sua conta para mudar os links do perfil')
  const response = await requestApi('/api/account/links', { method: 'PUT', body: { links: urls }, token: session.token })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error ?? 'Não deu para salvar os links agora. Tente de novo em instantes.')
  return body.links
}
