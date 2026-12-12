import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readSession, saveSession } from '../../database/meta-repository'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'

const GALENO = { id: 'galeno', email: 'galeno@exemplo.com', username: 'galeno', artistName: 'Galeno' }
const INSTAGRAM = { platform: 'instagram', url: 'https://www.instagram.com/galeno' }
const SPOTIFY = { platform: 'spotify' as const, url: 'https://open.spotify.com/artist/4Z8W4fKeB5YxbusRsdQVPb' }

function respondJson(body: unknown, status = 200) {
  return Promise.resolve({ ok: status < 400, status, json: async () => body })
}

function stubLinksApi(savedLinks: unknown[]) {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    if (url.includes('/api/account/links')) return respondJson({ links: savedLinks })
    if (url.includes('/api/public/users/galeno')) return respondJson({ profile: { username: 'galeno', artistName: 'Galeno', avatarUrl: null, links: [INSTAGRAM], songs: [] } })
    return respondJson({ cursor: 1, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], deletions: [] }, init })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function readSentLinks(fetchMock: ReturnType<typeof stubLinksApi>) {
  const [, init] = fetchMock.mock.calls.find(([url]) => url.includes('/api/account/links'))!
  return JSON.parse(String(init!.body)).links
}

async function openAccount() {
  renderAppAt('/')
  await userEvent.click((await screen.findAllByRole('button', { name: 'Conta de Galeno' }))[0])
  return screen.findByRole('dialog', { name: 'Sua conta' })
}

describe('Links do perfil', () => {
  beforeEach(async () => {
    await resetDatabase()
    await saveSession({ token: 'token-galeno', user: GALENO })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('adiciona um link reconhecendo a plataforma', async () => {
    const fetchMock = stubLinksApi([INSTAGRAM, SPOTIFY])
    const dialog = await openAccount()
    expect(await within(dialog).findByText('https://www.instagram.com/galeno')).toBeInTheDocument()
    await userEvent.type(within(dialog).getByLabelText('Link do perfil'), 'https://open.spotify.com/intl-pt/artist/4Z8W4fKeB5YxbusRsdQVPb?si=x')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar' }))
    expect(await within(dialog).findByText(SPOTIFY.url)).toBeInTheDocument()
    expect(readSentLinks(fetchMock)).toEqual([INSTAGRAM.url, 'https://open.spotify.com/intl-pt/artist/4Z8W4fKeB5YxbusRsdQVPb?si=x'])
  })

  it('recusa no aparelho um link que não é da plataforma, sem enviar', async () => {
    const fetchMock = stubLinksApi([])
    const dialog = await openAccount()
    await within(dialog).findByText('https://www.instagram.com/galeno')
    await userEvent.type(within(dialog).getByLabelText('Link do perfil'), 'https://instagram.com.golpe.io/galeno')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar' }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Esse link não é de nenhuma plataforma aceita')
    expect(fetchMock.mock.calls.some(([url]) => url.includes('/api/account/links'))).toBe(false)
  })

  it('remove um link', async () => {
    const fetchMock = stubLinksApi([])
    const dialog = await openAccount()
    await userEvent.click(await within(dialog).findByRole('button', { name: 'Remover Instagram' }))
    await expect.poll(() => within(dialog).queryByText(INSTAGRAM.url)).toBeNull()
    expect(readSentLinks(fetchMock)).toEqual([])
  })

  it('abre já com os links guardados no aparelho e guarda os que vierem do servidor', async () => {
    await saveSession({ token: 'token-galeno', user: { ...GALENO, profileLinks: [SPOTIFY] } })
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => undefined)))
    const dialog = await openAccount()
    expect(within(dialog).getByText(SPOTIFY.url)).toBeInTheDocument()
    expect(within(dialog).queryByText('Carregando seus links…')).not.toBeInTheDocument()
  })

  it('guarda no aparelho os links que vierem do servidor', async () => {
    stubLinksApi([])
    await openAccount()
    await expect.poll(async () => (await readSession())?.user.profileLinks).toEqual([INSTAGRAM])
  })
})
