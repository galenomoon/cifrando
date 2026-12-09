const VERSION_RE = /^\d+\.\d+\.(\d+)$/
const RELEASE_TAG_RE = /^build-(\d+)$/

export function readBuildNumberFromVersion(version: string): number | null {
  const match = version.trim().match(VERSION_RE)
  return match ? Number(match[1]) : null
}

export function readBuildNumberFromReleaseTag(tag: string): number | null {
  const match = tag.trim().match(RELEASE_TAG_RE)
  return match ? Number(match[1]) : null
}

export function formatAppVersion(buildNumber: number) {
  return `1.0.${buildNumber}`
}

export function isNewerBuild(currentVersion: string, latestBuildNumber: number) {
  const currentBuildNumber = readBuildNumberFromVersion(currentVersion)
  if (currentBuildNumber === null) return false
  return latestBuildNumber > currentBuildNumber
}
