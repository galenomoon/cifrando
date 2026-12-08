import { prisma } from '@/lib/prisma'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import {
  acceptInviteLink,
  addMemberByUsername,
  changeRole,
  createInviteLink,
  previewInvite,
  removeFromSetlist,
  revokeInviteLinks,
  searchUsersByName,
} from '../support/shared-setlist-requests'
import { buildSetlist, buildSetlistItem, buildSong, registerUser, runSync } from '../support/sync-fixtures'

async function readUserId(username: string) {
  return (await prisma.user.findFirstOrThrow({ where: { username } })).id
}

async function createSharedShow() {
  const anaToken = await registerUser('ana')
  const brunoToken = await registerUser('bruno')
  const caioToken = await registerUser('caio')
  await runSync(anaToken, null, {
    songs: [buildSong(), buildSong({ id: 'composicao-ana', origin: 'own', sourceUrl: null, content: 'D  G\nletra da ana' })],
    setlists: [buildSetlist()],
    setlistItems: [buildSetlistItem(), buildSetlistItem({ id: 'item-2', songId: 'composicao-ana', position: 'W' })],
  })
  return { anaToken, brunoToken, caioToken }
}

describeWithDatabase('repertórios compartilhados', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('convite por link: quem entra recebe o repertório, as pessoas e as músicas dele', async () => {
    const { anaToken, brunoToken } = await createSharedShow()
    const invite = await createInviteLink(anaToken, 'setlist-1', 'editor')
    expect((await previewInvite(invite.body.token)).body).toMatchObject({ setlistName: 'Bar do Zé', ownerName: 'ana', role: 'editor' })
    expect((await acceptInviteLink(brunoToken, invite.body.token)).body).toEqual({ setlistId: 'setlist-1' })
    const brunoPull = await runSync(brunoToken, null)
    expect(brunoPull.body.changes.setlists).toEqual([
      expect.objectContaining({ id: 'setlist-1', role: 'editor', members: [expect.objectContaining({ username: 'ana', role: 'owner' }), expect.objectContaining({ username: 'bruno', role: 'editor' })] }),
    ])
    expect(brunoPull.body.changes.setlistItems.map((item: { id: string }) => item.id).sort()).toEqual(['item-1', 'item-2'])
    expect(brunoPull.body.changes.songs).toEqual([])
    const sharedSongs = brunoPull.body.changes.setlistSongs
    expect(sharedSongs.find((song: { id: string }) => song.id === 'song-1').content).toBeNull()
    expect(sharedSongs.find((song: { id: string }) => song.id === 'composicao-ana').content).toBe('D  G\nletra da ana')
  })

  it('quem edita adiciona música da própria biblioteca e o dono recebe com quem adicionou', async () => {
    const { anaToken, brunoToken } = await createSharedShow()
    await acceptInviteLink(brunoToken, (await createInviteLink(anaToken, 'setlist-1', 'editor')).body.token)
    await runSync(brunoToken, null, {
      songs: [buildSong({ id: 'do-bruno', origin: 'own', sourceUrl: null, title: 'Do Bruno', content: 'A  E\nbruno' })],
      setlistItems: [buildSetlistItem({ id: 'item-bruno', songId: 'do-bruno', position: 'X', updatedAt: 2000 })],
    })
    const anaPull = await runSync(anaToken, null)
    expect(anaPull.body.changes.setlistItems.find((item: { id: string }) => item.id === 'item-bruno')).toMatchObject({ addedById: await readUserId('bruno') })
    expect(anaPull.body.changes.setlistSongs).toEqual([expect.objectContaining({ id: 'do-bruno', content: 'A  E\nbruno' })])
  })

  it('quem só lê não consegue alterar nada, nem pelo sync', async () => {
    const { anaToken, caioToken } = await createSharedShow()
    expect((await addMemberByUsername(anaToken, 'setlist-1', '@Caio', 'viewer')).status).toBe(201)
    await runSync(caioToken, null, {
      setlists: [buildSetlist({ name: 'Mudado pelo leitor', updatedAt: 9000 })],
      setlistItems: [buildSetlistItem({ transposeOverride: 5, updatedAt: 9000 }), buildSetlistItem({ id: 'intruso', position: 'Z', updatedAt: 9000 })],
      deletions: [{ entity: 'setlistItem', id: 'item-2', deletedAt: 9000 }, { entity: 'setlist', id: 'setlist-1', deletedAt: 9000 }],
    })
    expect(await prisma.setlist.findUniqueOrThrow({ where: { id: 'setlist-1' } })).toMatchObject({ name: 'Bar do Zé', deletedAt: null })
    expect(await prisma.setlistItem.findMany({ orderBy: { id: 'asc' }, select: { id: true, transposeOverride: true, deletedAt: true } })).toEqual([
      { id: 'item-1', transposeOverride: null, deletedAt: null },
      { id: 'item-2', transposeOverride: null, deletedAt: null },
    ])
  })

  it('o dono muda o nível e remove; quem saiu perde o repertório no próximo sync', async () => {
    const { anaToken, brunoToken } = await createSharedShow()
    await addMemberByUsername(anaToken, 'setlist-1', 'bruno', 'viewer')
    const firstPull = await runSync(brunoToken, null)
    expect(firstPull.body.changes.setlists[0].role).toBe('viewer')
    const brunoId = await readUserId('bruno')
    expect((await changeRole(anaToken, 'setlist-1', brunoId, 'editor')).status).toBe(204)
    expect((await runSync(brunoToken, null)).body.changes.setlists[0].role).toBe('editor')
    expect((await removeFromSetlist(anaToken, 'setlist-1', brunoId)).status).toBe(204)
    const afterRemoval = await runSync(brunoToken, firstPull.body.cursor)
    expect(afterRemoval.body.changes.setlists).toEqual([])
    expect(afterRemoval.body.changes.deletions).toEqual(expect.arrayContaining([expect.objectContaining({ entity: 'setlist', id: 'setlist-1' })]))
  })

  it('a pessoa pode sair sozinha', async () => {
    const { anaToken, brunoToken } = await createSharedShow()
    await addMemberByUsername(anaToken, 'setlist-1', 'bruno', 'editor')
    expect((await removeFromSetlist(brunoToken, 'setlist-1', await readUserId('bruno'))).status).toBe(204)
    expect((await runSync(brunoToken, null)).body.changes.setlists).toEqual([])
  })

  it('só o dono convida e as mensagens dizem o que houve', async () => {
    const { anaToken, brunoToken } = await createSharedShow()
    await addMemberByUsername(anaToken, 'setlist-1', 'bruno', 'editor')
    expect((await createInviteLink(brunoToken, 'setlist-1', 'editor')).body.error).toBe('Só o dono do repertório pode convidar e mudar o nível das pessoas')
    expect((await createInviteLink(anaToken, 'setlist-1', 'admin')).body.error).toBe('Escolha o nível: “editor” (edita o repertório) ou “viewer” (só lê)')
    expect((await createInviteLink(anaToken, 'nao-existe', 'editor')).body.error).toBe('Este repertório ainda não chegou ao servidor. Espere sincronizar e tente de novo.')
    expect((await addMemberByUsername(anaToken, 'setlist-1', 'fantasma', 'editor')).body.error).toBe('Não existe ninguém com o usuário @fantasma')
  })

  it('o mesmo nível reaproveita o link e revogar invalida', async () => {
    const { anaToken, caioToken } = await createSharedShow()
    const first = await createInviteLink(anaToken, 'setlist-1', 'viewer')
    const second = await createInviteLink(anaToken, 'setlist-1', 'viewer')
    expect(second.body.token).toBe(first.body.token)
    expect((await revokeInviteLinks(anaToken, 'setlist-1')).status).toBe(204)
    expect((await acceptInviteLink(caioToken, first.body.token)).body.error).toBe('Este convite não vale mais: peça um link novo para quem convidou')
  })

  it('busca pessoas pelo usuário ou nome, sem incluir quem busca', async () => {
    const { anaToken } = await createSharedShow()
    expect((await searchUsersByName(anaToken, '@br')).map(user => user.username)).toEqual(['bruno'])
    expect(await searchUsersByName(anaToken, 'an')).toEqual([])
    expect(await searchUsersByName(anaToken, 'a')).toEqual([])
  })
})
