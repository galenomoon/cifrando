import { describe, expect, it } from 'vitest'
import { MAXIMUM_AVATAR_BYTES, validateAvatarImage } from './avatar-image'

const JPEG_HEADER = [0xff, 0xd8, 0xff, 0xe0]

describe('validateAvatarImage', () => {
  it('aceita um JPEG dentro do limite', () => {
    expect(validateAvatarImage(new Uint8Array(JPEG_HEADER))).toBeUndefined()
  })

  it('explica quando não veio nada', () => {
    expect(validateAvatarImage(new Uint8Array())).toBe('Nenhuma foto chegou: escolha uma imagem e tente de novo')
  })

  it('explica o tamanho quando passa do limite', () => {
    const bytes = new Uint8Array(MAXIMUM_AVATAR_BYTES + 2048)
    bytes.set(JPEG_HEADER)
    expect(validateAvatarImage(bytes)).toBe('A foto tem 152 KB e o limite é 150 KB')
  })

  it('recusa o que não é JPEG', () => {
    expect(validateAvatarImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe('A foto precisa chegar em JPEG: recorte de novo pelo app')
  })
})
