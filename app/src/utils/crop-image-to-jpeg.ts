import { AVATAR_SIZE_PIXELS, MAXIMUM_AVATAR_BYTES } from '@cifrando/core'
import type { Area } from 'react-easy-crop'

const JPEG_QUALITIES = [0.85, 0.7, 0.55]

function loadImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Não deu para abrir essa imagem: tente uma foto em JPG ou PNG'))
    image.src = source
  })
}

function exportCanvasAsJpeg(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('O aparelho não conseguiu gerar a foto recortada'))), 'image/jpeg', quality)
  })
}

async function encodeBlobAsBase64(blob: Blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  return btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))
}

export async function cropImageToJpeg(source: string, area: Area) {
  const image = await loadImage(source)
  const canvas = document.createElement('canvas')
  canvas.width = AVATAR_SIZE_PIXELS
  canvas.height = AVATAR_SIZE_PIXELS
  const context = canvas.getContext('2d')
  if (!context) throw new Error('O aparelho não conseguiu gerar a foto recortada')
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, AVATAR_SIZE_PIXELS, AVATAR_SIZE_PIXELS)
  for (const quality of JPEG_QUALITIES) {
    const blob = await exportCanvasAsJpeg(canvas, quality)
    if (blob.size <= MAXIMUM_AVATAR_BYTES) return encodeBlobAsBase64(blob)
  }
  throw new Error('A foto ficou grande demais mesmo comprimida: tente outra imagem')
}
