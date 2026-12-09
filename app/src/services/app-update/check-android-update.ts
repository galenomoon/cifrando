import { isNewerBuild } from '@cifrando/core'
import { FileOpener } from '@capawesome-team/capacitor-file-opener'
import { FileTransfer } from '@capacitor/file-transfer'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { readAppVersion } from '../../utils/read-app-version'
import { requestApi } from '../request-api'
import type { AppUpdate, ReportUpdateProgress } from './app-update'

const UPDATE_FILE_NAME = 'cifrando-update.apk'
const APK_MIME_TYPE = 'application/vnd.android.package-archive'

type LatestAndroidRelease = {
  version: string
  buildNumber: number
  downloadUrl: string
}

async function downloadAndOpenInstaller(downloadUrl: string, onProgress: ReportUpdateProgress) {
  const { uri } = await Filesystem.getUri({ directory: Directory.Cache, path: UPDATE_FILE_NAME })
  const progressListener = await FileTransfer.addListener('progress', status => onProgress(status.lengthComputable ? status.bytes / status.contentLength : null))
  try {
    await FileTransfer.downloadFile({ url: downloadUrl, path: uri, progress: true })
  } finally {
    await progressListener.remove()
  }
  await FileOpener.openFile({ path: uri, mimeType: APK_MIME_TYPE })
}

export async function checkAndroidUpdate(): Promise<AppUpdate | null> {
  const response = await requestApi('/api/app/android/latest')
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error ?? 'Não deu para procurar atualização agora. Tente de novo em instantes.')
  const latest = body as LatestAndroidRelease
  if (!isNewerBuild(readAppVersion(), latest.buildNumber)) return null
  return { version: latest.version, install: onProgress => downloadAndOpenInstaller(latest.downloadUrl, onProgress) }
}
