export type ReportUpdateProgress = (fraction: number | null) => void

export type AppUpdate = {
  version: string
  install: (onProgress: ReportUpdateProgress) => Promise<void>
}
