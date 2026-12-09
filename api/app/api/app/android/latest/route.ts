import { formatAppVersion, readBuildNumberFromReleaseTag } from '@cifrando/core'
import { NextResponse } from 'next/server'

const RELEASES_REPOSITORY = 'galenomoon/cifrando-releases'
const LATEST_RELEASE_URL = `https://api.github.com/repos/${RELEASES_REPOSITORY}/releases/latest`
const RELEASE_CHECK_INTERVAL_SECONDS = 300

export async function GET() {
  const response = await fetch(LATEST_RELEASE_URL, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'cifrando-api' },
    next: { revalidate: RELEASE_CHECK_INTERVAL_SECONDS },
  }).catch(() => null)
  if (!response?.ok) return NextResponse.json({ error: 'Não deu para consultar a última versão no GitHub agora. Tente de novo em instantes.' }, { status: 502 })
  const release = await response.json()
  const buildNumber = readBuildNumberFromReleaseTag(String(release.tag_name ?? ''))
  if (buildNumber === null) return NextResponse.json({ error: 'A última versão publicada não segue o padrão build-N' }, { status: 502 })
  return NextResponse.json({
    buildNumber,
    version: formatAppVersion(buildNumber),
    downloadUrl: `https://github.com/${RELEASES_REPOSITORY}/releases/download/build-${buildNumber}/cifrando.apk`,
  })
}
