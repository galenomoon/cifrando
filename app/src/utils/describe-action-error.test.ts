import { describe, expect, it } from 'vitest'
import { OfflineError } from '../services/offline-error'
import { describeActionError } from './describe-action-error'
import { describeRequestFailure } from './describe-request-failure'

describe('mensagens de falha de ação', () => {
  it('cancelamento não é falha', () => {
    expect(describeRequestFailure(new DOMException('cancelado', 'AbortError'))).toBeNull()
    expect(describeRequestFailure(new DOMException('outro', 'NotFoundError'))).toBe('error')
  })

  it('sem conexão usa a mensagem de offline da ação', () => {
    expect(describeActionError(new OfflineError(), 'Sem conexão: publicar precisa de internet')).toBe('Sem conexão: publicar precisa de internet')
  })

  it('erro conhecido mostra a própria mensagem e o resto cai na mensagem padrão', () => {
    expect(describeActionError(new Error('Nome já usado'), '')).toBe('Nome já usado')
    expect(describeActionError('falhou', '')).toBe('Não deu para salvar agora. Tente de novo em instantes.')
  })
})
