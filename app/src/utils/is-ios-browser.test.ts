import { afterEach, describe, expect, it, vi } from 'vitest'
import { isIosBrowser } from './is-ios-browser'

const IPHONE_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'
const MAC_SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15'

function simulateBrowser({ userAgent, platform = '', maxTouchPoints = 0, standalone }: { userAgent: string; platform?: string; maxTouchPoints?: number; standalone?: boolean }) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)
  vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform)
  Object.defineProperty(navigator, 'maxTouchPoints', { value: maxTouchPoints, configurable: true })
  Object.defineProperty(navigator, 'standalone', { value: standalone, configurable: true })
}

describe('navegador do iPhone e iPad', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    Object.defineProperty(navigator, 'standalone', { value: undefined, configurable: true })
  })

  it('reconhece o Safari do iPhone', () => {
    simulateBrowser({ userAgent: IPHONE_SAFARI })
    expect(isIosBrowser()).toBe(true)
  })

  it('reconhece o iPad, que se apresenta como Mac com tela de toque', () => {
    simulateBrowser({ userAgent: MAC_SAFARI, platform: 'MacIntel', maxTouchPoints: 5 })
    expect(isIosBrowser()).toBe(true)
  })

  it('não confunde um Mac com iPad', () => {
    simulateBrowser({ userAgent: MAC_SAFARI, platform: 'MacIntel' })
    expect(isIosBrowser()).toBe(false)
  })

  it('não conta quando o app já foi aberto pela tela de início', () => {
    simulateBrowser({ userAgent: IPHONE_SAFARI, standalone: true })
    expect(isIosBrowser()).toBe(false)
  })
})
