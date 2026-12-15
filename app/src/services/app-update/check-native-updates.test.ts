import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { checkAndroidUpdate } from './check-android-update'
import { checkDesktopUpdate } from './check-desktop-update'

type ProgressStatus = { bytes: number; contentLength: number; lengthComputable: boolean }

const plugins = vi.hoisted(() => ({
  downloadFile: vi.fn(),
  openFile: vi.fn(),
  removeListener: vi.fn(),
  progressListener: (_status: ProgressStatus) => undefined as void,
  macCheck: vi.fn(),
  relaunch: vi.fn(),
}))

vi.mock('../../utils/read-app-version', () => ({ readAppVersion: () => '1.0.57' }))
vi.mock('@capacitor/filesystem', () => ({
  Directory: { Cache: 'CACHE' },
  Filesystem: { getUri: async () => ({ uri: 'file:///cache/cifrando-update.apk' }) },
}))
vi.mock('@capacitor/file-transfer', () => ({
  FileTransfer: {
    addListener: async (_event: string, listener: typeof plugins.progressListener) => {
      plugins.progressListener = listener
      return { remove: plugins.removeListener }
    },
    downloadFile: plugins.downloadFile,
  },
}))
vi.mock('@capawesome-team/capacitor-file-opener', () => ({ FileOpener: { openFile: plugins.openFile } }))
vi.mock('@tauri-apps/plugin-updater', () => ({ check: plugins.macCheck }))
vi.mock('@tauri-apps/plugin-process', () => ({ relaunch: plugins.relaunch }))

const LATEST = { buildNumber: 60, version: '1.0.60', downloadUrl: 'https://exemplo.com/cifrando.apk' }

function respondWith(status: number, body?: unknown) {
  const json = body === undefined ? () => Promise.reject(new SyntaxError('sem corpo')) : async () => body
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: status < 400, status, json })))
}

describe('Atualização no Android', () => {
  beforeEach(() => vi.clearAllMocks())
  afterEach(() => vi.unstubAllGlobals())

  it('não oferece nada quando o aparelho já tem a última versão', async () => {
    respondWith(200, { ...LATEST, buildNumber: 57 })
    expect(await checkAndroidUpdate()).toBeNull()
  })

  it('repassa o motivo do servidor ou explica a falha', async () => {
    respondWith(503, { error: 'Nenhuma versão publicada ainda' })
    await expect(checkAndroidUpdate()).rejects.toThrow('Nenhuma versão publicada ainda')
    respondWith(500)
    await expect(checkAndroidUpdate()).rejects.toThrow('Não deu para procurar atualização agora. Tente de novo em instantes.')
  })

  it('baixa o APK informando o progresso e abre o instalador', async () => {
    respondWith(200, LATEST)
    plugins.downloadFile.mockImplementation(async () => {
      plugins.progressListener({ bytes: 25, contentLength: 100, lengthComputable: true })
      plugins.progressListener({ bytes: 50, contentLength: 0, lengthComputable: false })
    })
    const update = await checkAndroidUpdate()
    const onProgress = vi.fn()
    await update!.install(onProgress)
    expect(update!.version).toBe('1.0.60')
    expect(onProgress.mock.calls).toEqual([[0.25], [null]])
    expect(plugins.downloadFile).toHaveBeenCalledWith({ url: LATEST.downloadUrl, path: 'file:///cache/cifrando-update.apk', progress: true })
    expect(plugins.removeListener).toHaveBeenCalled()
    expect(plugins.openFile).toHaveBeenCalledWith({ path: 'file:///cache/cifrando-update.apk', mimeType: 'application/vnd.android.package-archive' })
  })

  it('para de ouvir o progresso e não abre o instalador quando o download falha', async () => {
    respondWith(200, LATEST)
    plugins.downloadFile.mockRejectedValue(new Error('Download interrompido'))
    const update = await checkAndroidUpdate()
    await expect(update!.install(vi.fn())).rejects.toThrow('Download interrompido')
    expect(plugins.removeListener).toHaveBeenCalled()
    expect(plugins.openFile).not.toHaveBeenCalled()
  })
})

describe('Atualização no desktop (Mac e Windows)', () => {
  beforeEach(() => vi.clearAllMocks())

  it('não oferece nada quando não há versão nova', async () => {
    plugins.macCheck.mockResolvedValue(null)
    expect(await checkDesktopUpdate()).toBeNull()
  })

  it('informa o progresso pelo tamanho total e reabre o app', async () => {
    plugins.macCheck.mockResolvedValue({
      version: '1.0.60',
      downloadAndInstall: async (onEvent: (event: unknown) => void) => {
        onEvent({ event: 'Started', data: { contentLength: 200 } })
        onEvent({ event: 'Progress', data: { chunkLength: 50 } })
        onEvent({ event: 'Progress', data: { chunkLength: 150 } })
        onEvent({ event: 'Finished' })
      },
    })
    const update = await checkDesktopUpdate()
    const onProgress = vi.fn()
    await update!.install(onProgress)
    expect(update!.version).toBe('1.0.60')
    expect(onProgress.mock.calls).toEqual([[0.25], [1]])
    expect(plugins.relaunch).toHaveBeenCalled()
  })

  it('informa progresso indefinido quando não sabe o tamanho', async () => {
    plugins.macCheck.mockResolvedValue({
      version: '1.0.60',
      downloadAndInstall: async (onEvent: (event: unknown) => void) => {
        onEvent({ event: 'Started', data: {} })
        onEvent({ event: 'Progress', data: { chunkLength: 50 } })
      },
    })
    const onProgress = vi.fn()
    await (await checkDesktopUpdate())!.install(onProgress)
    expect(onProgress).toHaveBeenCalledWith(null)
  })
})
