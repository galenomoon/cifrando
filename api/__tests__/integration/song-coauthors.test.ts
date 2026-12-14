import { NextRequest } from 'next/server'
import { DELETE as removeSongViewer, PATCH as changeSongViewerRole } from '@/app/api/songs/[songId]/viewers/[userId]/route'
import { GET as listSongViewers, POST as addSongViewer } from '@/app/api/songs/[songId]/viewers/route'
import { prisma } from '@/lib/prisma'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import { buildAuthorizedRequest, buildJsonRequest } from '../support/requests'
import { buildSong, registerUser, runSync } from '../support/sync-fixtures'

const songParams = { params: Promise.resolve({ songId: 'feat' }) }

async function setUpFeat() {
  const anaToken = await registerUser('ana')
  const brunoToken = await registerUser('bruno')
  await runSync(anaToken, null, { songs: [buildSong({ id: 'feat', origin: 'own', sourceUrl: null, title: 'Feat', content: 'G  C\nletra da ana', updatedAt: 1000 })] })
  const brunoId = (await prisma.user.findFirstOrThrow({ where: { username: 'bruno' } })).id
  return { anaToken, brunoToken, brunoId }
}

function viewerParams(userId: string) {
  return { params: Promise.resolve({ songId: 'feat', userId }) }
}

describeWithDatabase('coautores de uma música', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('quem pode editar recebe a música, edita e a edição chega na autora', async () => {
    const { anaToken, brunoToken } = await setUpFeat()
    expect((await addSongViewer(buildJsonRequest('/x', { username: 'bruno', role: 'editor' }, anaToken), songParams)).status).toBe(201)
    const brunoPull = await runSync(brunoToken, null)
    expect(brunoPull.body.changes.songs).toEqual([expect.objectContaining({ id: 'feat', content: 'G  C\nletra da ana', authorUsername: 'ana' })])
    await runSync(brunoToken, brunoPull.body.cursor, {
      songs: [buildSong({ id: 'feat', origin: 'own', sourceUrl: null, title: 'Feat (com Bruno)', content: 'G  C\nletra da ana\nverso do bruno', visibility: 'public', updatedAt: 2000 })],
    })
    const anaPull = await runSync(anaToken, null)
    expect(anaPull.body.changes.songs).toEqual([expect.objectContaining({ id: 'feat', title: 'Feat (com Bruno)', content: 'G  C\nletra da ana\nverso do bruno', visibility: 'private' })])
  })

  it('quem só vê não recebe a música nem consegue mudar o texto', async () => {
    const { anaToken, brunoToken } = await setUpFeat()
    await addSongViewer(buildJsonRequest('/x', { username: 'bruno' }, anaToken), songParams)
    const brunoPull = await runSync(brunoToken, null)
    expect(brunoPull.body.changes.songs).toEqual([])
    await runSync(brunoToken, null, { songs: [buildSong({ id: 'feat', origin: 'own', sourceUrl: null, content: 'invadido', updatedAt: 3000 })] })
    expect((await prisma.librarySong.findUniqueOrThrow({ where: { id: 'feat' } })).content).toBe('G  C\nletra da ana')
  })

  it('perder o acesso de edição tira a música do aparelho; voltar a ter traz de volta', async () => {
    const { anaToken, brunoToken, brunoId } = await setUpFeat()
    await addSongViewer(buildJsonRequest('/x', { username: 'bruno', role: 'editor' }, anaToken), songParams)
    const firstPull = await runSync(brunoToken, null)
    await new Promise(resolve => setTimeout(resolve, 5))
    const changed = await changeSongViewerRole(buildJsonRequest('/x', { role: 'viewer' }, anaToken, 'PATCH'), viewerParams(brunoId))
    expect(await changed.json()).toEqual({ role: 'viewer' })
    const demotedPull = await runSync(brunoToken, firstPull.body.cursor)
    expect(demotedPull.body.changes.deletions).toEqual([expect.objectContaining({ entity: 'song', id: 'feat' })])
    await changeSongViewerRole(buildJsonRequest('/x', { role: 'editor' }, anaToken, 'PATCH'), viewerParams(brunoId))
    expect((await runSync(brunoToken, null)).body.changes.songs).toHaveLength(1)
    expect((await removeSongViewer(buildAuthorizedRequest('/x', anaToken, 'DELETE'), viewerParams(brunoId))).status).toBe(204)
    const removedPull = await runSync(brunoToken, null)
    expect(removedPull.body.changes.songs).toEqual([])
    expect(removedPull.body.changes.deletions).toEqual([expect.objectContaining({ entity: 'song', id: 'feat' })])
    expect(await (await listSongViewers(buildAuthorizedRequest('/x', anaToken), songParams)).json()).toEqual({ viewers: [] })
  })

  it('coautor que remove a música da biblioteca sai dela, sem apagar a da autora', async () => {
    const { anaToken, brunoToken } = await setUpFeat()
    await addSongViewer(buildJsonRequest('/x', { username: 'bruno', role: 'editor' }, anaToken), songParams)
    await runSync(brunoToken, null, { deletions: [{ entity: 'song', id: 'feat', deletedAt: Date.now() }] })
    expect((await prisma.librarySong.findUniqueOrThrow({ where: { id: 'feat' } })).deletedAt).toBeNull()
    expect(await (await listSongViewers(buildAuthorizedRequest('/x', anaToken), songParams)).json()).toEqual({ viewers: [] })
  })

  it('música apagada pela autora sai do aparelho do coautor, e edição antiga dele é ignorada', async () => {
    const { anaToken, brunoToken } = await setUpFeat()
    await addSongViewer(buildJsonRequest('/x', { username: 'bruno', role: 'editor' }, anaToken), songParams)
    await runSync(anaToken, null, { deletions: [{ entity: 'song', id: 'feat', deletedAt: 5000 }] })
    const brunoPull = await runSync(brunoToken, null)
    expect(brunoPull.body.changes.deletions).toEqual([expect.objectContaining({ entity: 'song', id: 'feat' })])
    await runSync(brunoToken, null, { songs: [buildSong({ id: 'feat', origin: 'own', sourceUrl: null, content: 'tarde demais', updatedAt: 9000 })] })
    expect((await prisma.librarySong.findUniqueOrThrow({ where: { id: 'feat' } })).content).toBeNull()
    await runSync(brunoToken, null, { songs: [buildSong({ id: 'feat', origin: 'own', sourceUrl: null, content: 'mais velha', updatedAt: 10 })] })
  })

  it('recusa nível desconhecido e quem não é a autora', async () => {
    const { anaToken, brunoToken, brunoId } = await setUpFeat()
    const unknownRole = await addSongViewer(buildJsonRequest('/x', { username: 'bruno', role: 'dono' }, anaToken), songParams)
    expect(await unknownRole.json()).toEqual({ error: 'Escolha se a pessoa pode ver ou pode editar a música' })
    const unknownChange = await changeSongViewerRole(buildJsonRequest('/x', { role: 'dono' }, anaToken, 'PATCH'), viewerParams(brunoId))
    expect(unknownChange.status).toBe(400)
    expect((await changeSongViewerRole(buildJsonRequest('/x', { role: 'editor' }, brunoToken, 'PATCH'), viewerParams(brunoId))).status).toBe(403)
    expect((await changeSongViewerRole(new NextRequest('http://localhost/x', { method: 'PATCH' }), viewerParams(brunoId))).status).toBe(401)
  })
})
