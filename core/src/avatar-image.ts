export const AVATAR_SIZE_PIXELS = 256
export const MAXIMUM_AVATAR_BYTES = 150 * 1024
export const AVATAR_CONTENT_TYPE = 'image/jpeg'

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff]

export function validateAvatarImage(bytes: Uint8Array): string | undefined {
  if (bytes.length === 0) return 'Nenhuma foto chegou: escolha uma imagem e tente de novo'
  if (bytes.length > MAXIMUM_AVATAR_BYTES) return `A foto tem ${Math.ceil(bytes.length / 1024)} KB e o limite é ${MAXIMUM_AVATAR_BYTES / 1024} KB`
  if (!JPEG_SIGNATURE.every((byte, index) => bytes[index] === byte)) return 'A foto precisa chegar em JPEG: recorte de novo pelo app'
  return undefined
}
