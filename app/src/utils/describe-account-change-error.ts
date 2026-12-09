import { describeRequestFailure } from './describe-request-failure'

export function describeAccountChangeError(error: unknown, offlineMessage: string) {
  if (describeRequestFailure(error) === 'offline') return offlineMessage
  if (error instanceof Error) return error.message
  return 'Não deu para salvar agora. Tente de novo em instantes.'
}
