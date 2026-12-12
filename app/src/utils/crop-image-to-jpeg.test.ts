import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cropImageToJpeg } from './crop-image-to-jpeg'

const AREA = { x: 10, y: 20, width: 300, height: 300 }
const LIMIT_BYTES = 150 * 1024

const fakes = vi.hoisted(() => ({ imageLoads: true, blobSizes: [] as (number | null)[], qualities: [] as number[] }))

class FakeImage {
  onload: () => void = () => undefined
  onerror: () => void = () => undefined
  set src(_value: string) {
    queueMicrotask(() => (fakes.imageLoads ? this.onload() : this.onerror()))
  }
}

function createFakeContext() {
  return { imageSmoothingQuality: 'low', drawImage: vi.fn() }
}

describe('cropImageToJpeg', () => {
  let context: ReturnType<typeof createFakeContext> | null

  beforeEach(() => {
    fakes.imageLoads = true
    fakes.qualities = []
    context = createFakeContext()
    vi.stubGlobal('Image', FakeImage)
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => context as unknown as CanvasRenderingContext2D)
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback, _type, quality) => {
      fakes.qualities.push(quality as number)
      const size = fakes.blobSizes.shift()
      callback(size === null || size === undefined ? null : new Blob([new Uint8Array(size).fill(65)]))
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('recorta a área para o tamanho do avatar e devolve em base64', async () => {
    fakes.blobSizes = [3]
    expect(await cropImageToJpeg('blob:foto', AREA)).toBe(btoa('AAA'))
    expect(context!.drawImage).toHaveBeenCalledWith(expect.any(FakeImage), 10, 20, 300, 300, 0, 0, 256, 256)
    expect(context!.imageSmoothingQuality).toBe('high')
    expect(fakes.qualities).toEqual([0.8])
  })

  it('comprime mais até caber no limite', async () => {
    fakes.blobSizes = [LIMIT_BYTES + 1, 2]
    expect(await cropImageToJpeg('blob:foto', AREA)).toBe(btoa('AA'))
    expect(fakes.qualities).toEqual([0.8, 0.7])
  })

  it('desiste quando nem a maior compressão cabe', async () => {
    fakes.blobSizes = [LIMIT_BYTES + 1, LIMIT_BYTES + 1, LIMIT_BYTES + 1]
    await expect(cropImageToJpeg('blob:foto', AREA)).rejects.toThrow('A foto ficou grande demais mesmo comprimida: tente outra imagem')
  })

  it('explica quando a imagem não abre', async () => {
    fakes.imageLoads = false
    await expect(cropImageToJpeg('blob:quebrada', AREA)).rejects.toThrow('Não deu para abrir essa imagem: tente uma foto em JPG ou PNG')
  })

  it('explica quando o aparelho não consegue desenhar ou gerar a foto', async () => {
    context = null
    await expect(cropImageToJpeg('blob:foto', AREA)).rejects.toThrow('O aparelho não conseguiu gerar a foto recortada')
    context = createFakeContext()
    fakes.blobSizes = [null]
    await expect(cropImageToJpeg('blob:foto', AREA)).rejects.toThrow('O aparelho não conseguiu gerar a foto recortada')
  })
})
