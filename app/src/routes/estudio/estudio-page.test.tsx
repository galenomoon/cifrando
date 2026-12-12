import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../../database/cifrando-database'
import { saveSession } from '../../database/meta-repository'
import { createFork, findForkOf } from '../../database/studio-repository'
import { openSongMoreMenu } from '../../test/song-viewer-actions'
import { renderAppAt } from '../../test/render-app-at'
import { resetDatabase } from '../../test/reset-database'
import { seedSong } from '../../test/seed-setlist'

const ANA = { id: 'ana', email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima' }

function stubOfflineServer() {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
}

describe('Estúdio', () => {
  beforeEach(resetDatabase)
  afterEach(() => vi.unstubAllGlobals())

  it('editar sem conta pede login e, depois de entrar, abre a sua versão', async () => {
    const original = await seedSong('Aquarela', 'G', 'G  D\noriginal')
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.includes('/api/auth/login')) return Promise.resolve({ ok: true, status: 200, json: async () => ({ token: 't', user: ANA }) })
        return Promise.reject(new TypeError('Failed to fetch'))
      }),
    )
    const router = renderAppAt(`/musica/${original.id}`)
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: /Criar minha versão|Editar/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Entre para sincronizar' })
    expect(within(dialog).getByText(/cria a sua versão dela/)).toBeInTheDocument()
    await userEvent.type(within(dialog).getByLabelText('Email'), 'ana@exemplo.com')
    await userEvent.type(within(dialog).getByLabelText('Senha'), 'segredo123')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Entrar' }))
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/estudio\//))
    const fork = await findForkOf(original.id)
    expect(router.state.location.pathname).toBe(`/estudio/${fork!.id}`)
    expect(await screen.findByText('Sua versão. A original do Cifra Club continua igual na biblioteca.')).toBeInTheDocument()
  })

  it('edita numa view só, o modo Ler mostra a prévia e tudo fica salvo, sem mexer na original', async () => {
    stubOfflineServer()
    await saveSession({ token: 't', user: ANA })
    const original = await seedSong('Aquarela', 'G', 'G  D\noriginal')
    const router = renderAppAt(`/musica/${original.id}`)
    await userEvent.click((await openSongMoreMenu()).getByRole('menuitem', { name: /Criar minha versão|Editar/ }))
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/estudio\//))
    const editor = await screen.findByRole('textbox', { name: 'Texto da cifra' })
    await userEvent.click(editor)
    await userEvent.keyboard('{Control>}{End}{/Control}{Enter}Em  C')
    expect(screen.queryByRole('region', { name: 'Prévia' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Ler' }))
    const preview = screen.getByRole('region', { name: 'Prévia' })
    expect(await within(preview).findByRole('button', { name: 'Em' })).toBeInTheDocument()
    const forkId = router.state.location.pathname.split('/').at(-1)!
    await expect.poll(async () => (await database.songs.get(forkId))?.content).toContain('Em  C')
    expect((await database.songs.get(original.id))?.content).toBe('G  D\noriginal')
  })

  it('o teclado de acordes escreve no editor', async () => {
    stubOfflineServer()
    await saveSession({ token: 't', user: ANA })
    const fork = await createFork((await seedSong('Aquarela', 'G', '')).id)
    renderAppAt(`/estudio/${fork.id}`)
    const keyboard = await screen.findByRole('group', { name: 'Teclado de acordes' })
    await userEvent.click(within(keyboard).getByRole('button', { name: 'A' }))
    await userEvent.click(within(keyboard).getByRole('button', { name: 'Mostrar modificadores' }))
    await userEvent.click(within(keyboard).getByRole('button', { name: 'm' }))
    await userEvent.click(within(keyboard).getByRole('button', { name: '7' }))
    expect(screen.getByRole('textbox', { name: 'Texto da cifra' })).toHaveTextContent('Am7')
  })

  it('nova composição com conta abre o editor e pode ficar pública', async () => {
    stubOfflineServer()
    await saveSession({ token: 't', user: ANA })
    const router = renderAppAt('/')
    await userEvent.click((await screen.findAllByRole('button', { name: 'Nova composição' }))[0])
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/estudio\//))
    const songId = router.state.location.pathname.split('/').at(-1)!
    expect(await database.songs.get(songId)).toMatchObject({ origin: 'own', artist: 'Ana Lima' })
    await userEvent.click(await screen.findByRole('button', { name: 'Privada' }))
    await expect.poll(async () => (await database.songs.get(songId))?.isPublic).toBe(true)
  })

  it('versão de cifra do Cifra Club não oferece publicar', async () => {
    stubOfflineServer()
    await saveSession({ token: 't', user: ANA })
    const fork = await createFork((await seedSong('Aquarela')).id)
    renderAppAt(`/estudio/${fork.id}`)
    await screen.findByRole('textbox', { name: 'Texto da cifra' })
    expect(screen.queryByRole('button', { name: 'Privada' })).not.toBeInTheDocument()
  })

  it('a música importada mostra o atalho para a sua versão', async () => {
    stubOfflineServer()
    const original = await seedSong('Aquarela')
    const fork = await createFork(original.id)
    renderAppAt(`/musica/${original.id}`)
    const menu = await openSongMoreMenu()
    await userEvent.click(await menu.findByRole('menuitem', { name: 'Abrir minha versão' }))
    expect(await screen.findByRole('heading', { name: fork.title })).toBeInTheDocument()
  })
})
