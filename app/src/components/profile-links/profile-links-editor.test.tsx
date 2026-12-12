import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { OfflineError } from '../../services/offline-error'
import { readCurrentToast } from '../../stores/toast-store'
import { resetDatabase } from '../../test/reset-database'
import { ProfileLinksEditor } from './profile-links-editor'

const api = vi.hoisted(() => ({ saveProfileLinks: vi.fn(), fetchPublicProfile: vi.fn() }))

vi.mock('../../services/profile-links-api', () => ({ saveProfileLinks: api.saveProfileLinks }))
vi.mock('../../services/public-profile-api', () => ({ fetchPublicProfile: api.fetchPublicProfile }))

const INSTAGRAM = { platform: 'instagram' as const, url: 'https://www.instagram.com/galeno' }
const SPOTIFY = { platform: 'spotify' as const, url: 'https://open.spotify.com/artist/4Z8W4fKeB5YxbusRsdQVPb' }

describe('Editor de links do perfil', () => {
  beforeEach(async () => {
    await resetDatabase()
    api.saveProfileLinks.mockReset()
    api.fetchPublicProfile.mockReset()
  })

  it('avisa que está carregando os links', () => {
    api.fetchPublicProfile.mockReturnValue(new Promise(() => undefined))
    render(<ProfileLinksEditor username="galeno" />)
    expect(screen.getByText('Carregando seus links…')).toBeInTheDocument()
  })

  it.each([
    ['sem conexão', () => Promise.reject(new OfflineError())],
    ['com erro do servidor', () => Promise.reject(new Error('500'))],
    ['quando o perfil não existe', () => Promise.resolve(null)],
  ])('pede conexão para ver os links %s', async (_case, respond) => {
    api.fetchPublicProfile.mockImplementation(respond)
    render(<ProfileLinksEditor username="galeno" />)
    expect(await screen.findByText('Conecte-se para ver e mudar os links do seu perfil.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Link do perfil')).not.toBeInTheDocument()
  })

  it('explica quando não dá para salvar sem internet e mantém o link digitado', async () => {
    api.fetchPublicProfile.mockReturnValue(new Promise(() => undefined))
    api.saveProfileLinks.mockRejectedValue(new OfflineError())
    render(<ProfileLinksEditor username="galeno" cachedLinks={[INSTAGRAM]} />)
    await userEvent.type(screen.getByLabelText('Link do perfil'), 'https://open.spotify.com/artist/4Z8W4fKeB5YxbusRsdQVPb')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão: os links do perfil só mudam com internet')
    expect(screen.getByLabelText('Link do perfil')).toHaveValue('https://open.spotify.com/artist/4Z8W4fKeB5YxbusRsdQVPb')
    expect(screen.getByRole('button', { name: 'Remover Instagram' })).toBeEnabled()
  })

  it('remove um link mantendo os outros e avisa', async () => {
    api.fetchPublicProfile.mockReturnValue(new Promise(() => undefined))
    api.saveProfileLinks.mockResolvedValue([SPOTIFY])
    render(<ProfileLinksEditor username="galeno" cachedLinks={[INSTAGRAM, SPOTIFY]} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remover Instagram' }))
    expect(api.saveProfileLinks).toHaveBeenCalledWith([SPOTIFY.url])
    await expect.poll(() => readCurrentToast()?.message).toBe('Instagram saiu do seu perfil')
  })
})
