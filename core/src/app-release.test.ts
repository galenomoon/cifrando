import { describe, expect, it } from 'vitest'
import { formatAppVersion, isNewerBuild, readBuildNumberFromReleaseTag, readBuildNumberFromVersion } from './app-release'

describe('app-release', () => {
  it('lê o número do build da versão e da tag', () => {
    expect(readBuildNumberFromVersion('1.0.57')).toBe(57)
    expect(readBuildNumberFromVersion('dev')).toBeNull()
    expect(readBuildNumberFromReleaseTag('build-60')).toBe(60)
    expect(readBuildNumberFromReleaseTag('v1.0.60')).toBeNull()
  })

  it('formata a versão a partir do build', () => {
    expect(formatAppVersion(60)).toBe('1.0.60')
  })

  it('só acusa atualização quando o build publicado é maior', () => {
    expect(isNewerBuild('1.0.57', 60)).toBe(true)
    expect(isNewerBuild('1.0.60', 60)).toBe(false)
    expect(isNewerBuild('1.0.61', 60)).toBe(false)
  })

  it('não oferece atualização para build de desenvolvimento', () => {
    expect(isNewerBuild('dev', 60)).toBe(false)
  })
})
