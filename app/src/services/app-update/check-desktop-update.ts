import { relaunch } from '@tauri-apps/plugin-process'
import { check } from '@tauri-apps/plugin-updater'
import type { AppUpdate } from './app-update'

export async function checkDesktopUpdate(): Promise<AppUpdate | null> {
  const update = await check()
  if (!update) return null
  return {
    version: update.version,
    install: async onProgress => {
      let totalBytes: number | null = null
      let downloadedBytes = 0
      await update.downloadAndInstall(event => {
        if (event.event === 'Started') totalBytes = event.data.contentLength ?? null
        if (event.event !== 'Progress') return
        downloadedBytes += event.data.chunkLength
        onProgress(totalBytes ? downloadedBytes / totalBytes : null)
      })
      await relaunch()
    },
  }
}
