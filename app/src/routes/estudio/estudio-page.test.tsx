import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { database } from '../../database/cifrando-database'
import { saveSession } from '../../database/meta-repository'
import { createComposition, createFork, findForkOf } from '../../database/studio-repository'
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

  it('nova composição só entra na biblioteca depois da primeira alteração', async () => {
    stubOfflineServer()
    await saveSession({ token: 't', user: ANA })
    const router = renderAppAt('/')
    await userEvent.click((await screen.findAllByRole('button', { name: 'Nova composição' }))[0])
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/estudio\//))
    const songId = router.state.location.pathname.split('/').at(-1)!
    expect(await screen.findByText('Rascunho: entra na biblioteca quando você editar')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Compartilhar/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Versões' })).not.toBeInTheDocument()
    expect(await database.songs.get(songId)).toBeUndefined()
    await userEvent.type(screen.getByRole('textbox', { name: 'Título' }), ' novo')
    await expect.poll(async () => (await database.songs.get(songId))?.title).toBe('Sem título novo')
    expect(await database.songs.get(songId)).toMatchObject({ origin: 'own', artist: 'Ana Lima', content: expect.stringContaining('[Verso]') })
    expect(await screen.findByRole('button', { name: 'Compartilhar · Privada' })).toBeInTheDocument()
  })

  it('versão de cifra do Cifra Club não oferece publicar', async () => {
    stubOfflineServer()
    await saveSession({ token: 't', user: ANA })
    const fork = await createFork((await seedSong('Aquarela')).id)
    renderAppAt(`/estudio/${fork.id}`)
    await screen.findByRole('textbox', { name: 'Texto da cifra' })
    expect(screen.queryByRole('button', { name: /^Compartilhar/ })).not.toBeInTheDocument()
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

  it('guarda título, artista e tom da composição, com nome padrão quando o título fica vazio', async () => {
    stubOfflineServer()
    const composition = await createComposition('Ana Lima')
    renderAppAt(`/estudio/${composition.id}`)
    await userEvent.clear(await screen.findByRole('textbox', { name: 'Título' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Artista' }), ' e banda')
    const key = screen.getByRole('textbox', { name: 'Tom original' })
    await userEvent.clear(key)
    await userEvent.type(key, ' Dm ')
    await expect.poll(async () => database.songs.get(composition.id)).toMatchObject({ title: 'Sem título', artist: 'Ana Lima e banda', originalKey: 'Dm' })
    await userEvent.type(screen.getByRole('textbox', { name: 'Título' }), 'Maré')
    await expect.poll(async () => (await database.songs.get(composition.id))?.title).toBe('Maré')
  })

  it('sem tom escolhido, o tom acompanha os acordes e sugere uma alternativa', async () => {
    stubOfflineServer()
    const composition = await createComposition('Ana Lima')
    await database.songs.update(composition.id, { originalKey: '', content: '' })
    renderAppAt(`/estudio/${composition.id}`)
    const key = await screen.findByRole('textbox', { name: 'Tom original' })
    expect(key).toHaveValue('')
    await userEvent.click(await screen.findByRole('textbox', { name: 'Texto da cifra' }))
    await userEvent.keyboard('G  D  Em  C{Enter}letra{Enter}G  D  C  G')
    await waitFor(() => expect(key).toHaveValue('G'))
    expect(screen.getByText('pelos acordes')).toBeInTheDocument()
    await expect.poll(async () => (await database.songs.get(composition.id))?.originalKey).toBe('G')
    await userEvent.keyboard('{Control>}a{/Control}C  Am  C  Am')
    await userEvent.click(await screen.findByRole('button', { name: /^Usar o tom / }))
    await expect.poll(async () => (await database.songs.get(composition.id))?.originalKey).toMatch(/^(C|Am)$/)
    expect(screen.queryByText('pelos acordes')).not.toBeInTheDocument()
    await userEvent.keyboard('{Control>}a{/Control}D  A  Bm  G')
    expect(key).not.toHaveValue('D')
  })

  it('sugere a continuação da cifra e dá para desligar as sugestões', async () => {
    stubOfflineServer()
    const composition = await createComposition('Ana Lima')
    await database.songs.update(composition.id, { content: '[Verso]\nC  G  Am  F\nletra\nC  G' })
    renderAppAt(`/estudio/${composition.id}`)
    const editor = await screen.findByRole('textbox', { name: 'Texto da cifra' })
    await userEvent.click(editor)
    await userEvent.keyboard('{Control>}{End}{/Control}')
    await waitFor(() => expect(editor.querySelector('.cm-ghost-suggestion')).not.toBeNull())
    const toggle = screen.getByRole('button', { name: 'Sugestões' })
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(editor)
    await userEvent.keyboard('{Control>}{End}{/Control} ')
    await new Promise(resolve => setTimeout(resolve, 200))
    expect(editor.querySelector('.cm-ghost-suggestion')).toBeNull()
    await userEvent.click(toggle)
  })

  it('o botão de compartilhar mostra quem pode ver e abre as opções', async () => {
    stubOfflineServer()
    const composition = await createComposition('Ana Lima')
    await database.songs.update(composition.id, { visibility: 'unlisted' })
    renderAppAt(`/estudio/${composition.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Compartilhar · Não listada' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Compartilhar' }))
    await userEvent.click(dialog.getByRole('radio', { name: /^Pública/ }))
    expect(await screen.findByRole('button', { name: 'Compartilhar · Pública' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Compartilhar' })).not.toBeInTheDocument()
  })

  it('restaura uma versão antiga no editor e fecha a lista', async () => {
    stubOfflineServer()
    const composition = await createComposition('Ana Lima')
    await database.songVersions.add({ songId: composition.id, title: 'Sem título', content: '\n[Refrão]\nAm  F', reason: 'conflict', createdAt: 1 })
    renderAppAt(`/estudio/${composition.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Versões' }))
    const dialog = await screen.findByRole('dialog', { name: 'Versões' })
    expect(await within(dialog).findByText('perdeu para outro aparelho · [Refrão]')).toBeInTheDocument()
    const rows = within(dialog).getAllByRole('listitem')
    await userEvent.click(within(rows.at(-1)!).getByRole('button', { name: 'Restaurar' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Versões' })).not.toBeInTheDocument())
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Texto da cifra' })).toHaveTextContent('[Refrão]'))
    await expect.poll(async () => (await database.songs.get(composition.id))?.content).toBe('\n[Refrão]\nAm  F')
  })

  it('sem versões, avisa; versão em branco aparece sem trecho', async () => {
    stubOfflineServer()
    const composition = await createComposition('Ana Lima')
    renderAppAt(`/estudio/${composition.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Versões' }))
    const dialog = await screen.findByRole('dialog', { name: 'Versões' })
    await within(dialog).findByText(/início de uma edição/)
    await database.songVersions.clear()
    expect(await within(dialog).findByText('Nenhuma versão ainda.')).toBeInTheDocument()
    await database.songVersions.add({ songId: composition.id, title: 'Sem título', content: '  \n', reason: 'restore', createdAt: 2 })
    expect(await within(dialog).findByText('antes de restaurar ·')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Versões' })).not.toBeInTheDocument()
  })

  it('no celular, volta do modo Ler para Editar', async () => {
    stubOfflineServer()
    const composition = await createComposition('Ana Lima')
    renderAppAt(`/estudio/${composition.id}`)
    await userEvent.click(await screen.findByRole('radio', { name: 'Ler' }))
    expect(screen.queryByRole('group', { name: 'Teclado de acordes' })).not.toBeInTheDocument()
    await userEvent.click(within(screen.getByRole('region', { name: 'Prévia' })).getByRole('button', { name: 'C' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Editar' }))
    expect(screen.queryByRole('region', { name: 'Prévia' })).not.toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Teclado de acordes' })).toBeInTheDocument()
  })

  it('música que não existe mais avisa', async () => {
    renderAppAt('/estudio/sumiu')
    expect(await screen.findByText('Música não encontrada')).toBeInTheDocument()
  })
})
