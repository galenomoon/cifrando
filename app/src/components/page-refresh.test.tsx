import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderAppAt } from '../test/render-app-at'
import { resetDatabase } from '../test/reset-database'

const PROFILE = { username: 'galeno', artistName: 'Galeno', avatarUrl: null, links: [], songs: [] }

function stubProfileApi() {
  const fetchMock = vi.fn((url: string) => {
    if (url.includes('/api/public/users/galeno')) return Promise.resolve({ ok: true, status: 200, json: async () => ({ profile: PROFILE }) })
    return Promise.reject(new TypeError('Failed to fetch'))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function countProfileRequests(fetchMock: ReturnType<typeof stubProfileApi>) {
  return fetchMock.mock.calls.filter(([url]) => url.includes('/api/public/users/galeno')).length
}

function pullDown(target: Element, distance: number, horizontalDrift = 0) {
  fireEvent.touchStart(target, { touches: [{ clientX: 100, clientY: 100 }] })
  fireEvent.touchMove(target, { touches: [{ clientX: 100 + horizontalDrift / 2, clientY: 100 + distance / 2 }] })
  fireEvent.touchMove(target, { touches: [{ clientX: 100 + horizontalDrift, clientY: 100 + distance }] })
  fireEvent.touchEnd(target, { touches: [] })
}

async function openProfile() {
  const fetchMock = stubProfileApi()
  renderAppAt('/u/galeno')
  await screen.findByRole('heading', { name: 'Galeno' })
  return fetchMock
}

describe('Atualizar a página', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('F5 e Ctrl/⌘+R recarregam a página aberta', async () => {
    const fetchMock = await openProfile()
    expect(countProfileRequests(fetchMock)).toBe(1)
    await userEvent.keyboard('{F5}')
    await expect.poll(() => countProfileRequests(fetchMock)).toBe(2)
    await userEvent.keyboard('{Control>}r{/Control}')
    await expect.poll(() => countProfileRequests(fetchMock)).toBe(3)
    await userEvent.keyboard('{Meta>}r{/Meta}')
    await expect.poll(() => countProfileRequests(fetchMock)).toBe(4)
    expect(await screen.findByRole('heading', { name: 'Galeno' })).toBeInTheDocument()
  })

  it('Shift+⌘R fica com o navegador', async () => {
    const fetchMock = await openProfile()
    const event = new KeyboardEvent('keydown', { key: 'R', metaKey: true, shiftKey: true, cancelable: true })
    window.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(countProfileRequests(fetchMock)).toBe(1)
  })

  it('puxar para baixo no topo atualiza; puxão curto ou de lado não', async () => {
    const fetchMock = await openProfile()
    const scrollContainer = document.querySelector('[data-scroll-container]')!
    pullDown(scrollContainer, 60)
    pullDown(scrollContainer, 300, 400)
    expect(countProfileRequests(fetchMock)).toBe(1)
    pullDown(scrollContainer, 300)
    expect(await screen.findByRole('status', { name: 'Atualizando a página' })).toBeInTheDocument()
    await expect.poll(() => countProfileRequests(fetchMock)).toBe(2)
  })
})
