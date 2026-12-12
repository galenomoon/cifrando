import { describe, expect, it } from 'vitest'
import { SharingRequestError } from './sharing-request-error'

describe('SharingRequestError', () => {
  it('carrega a mensagem do servidor', () => {
    const error = new SharingRequestError('Só o dono pode convidar')
    expect(error).toBeInstanceOf(Error)
    expect(error).toMatchObject({ name: 'SharingRequestError', message: 'Só o dono pode convidar' })
  })
})
