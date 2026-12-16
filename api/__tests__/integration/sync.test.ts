import { POST as sync } from '@/app/api/sync/route'
import { prisma } from '@/lib/prisma'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import { buildJsonRequest } from '../support/requests'
import { buildPreference, buildSetlist, buildSetlistItem, buildSong, registerUser, runSync } from '../support/sync-fixtures'

describeWithDatabase('sync', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('o que um aparelho envia chega no outro', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, {
      songs: [buildSong()],
      preferences: [buildPreference()],
      setlists: [buildSetlist()],
      setlistItems: [buildSetlistItem()],
    })
    const otherDevice = await runSync(token, null)
    expect(otherDevice.body.changes.songs).toEqual([buildSong({ content: null })])
    expect(otherDevice.body.changes.preferences).toEqual([buildPreference()])
    expect(otherDevice.body.changes.setlists).toEqual([
      buildSetlist({ members: [{ userId: expect.any(String), username: 'ana', artistName: 'ana', role: 'owner' }] }),
    ])
    expect(otherDevice.body.changes.setlistItems).toEqual([buildSetlistItem({ addedById: expect.any(String) })])
  })

  it('as notas da música chegam no outro aparelho e a mais recente vence', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { songs: [buildSong()], songNotes: [{ songId: 'song-1', content: '<p><strong>Bateria</strong> começa</p>', updatedAt: 2000 }] })
    await runSync(token, null, { songNotes: [{ songId: 'song-1', content: '<p>versão antiga</p>', updatedAt: 1500 }] })
    const otherDevice = await runSync(token, null)
    expect(otherDevice.body.changes.songNotes).toEqual([{ songId: 'song-1', content: '<p><strong>Bateria</strong> começa</p>', updatedAt: 2000 }])
  })

  it('links para ouvir chegam no outro aparelho, só os do YouTube e do Spotify, e aparelho antigo fica sem links', async () => {
    const token = await registerUser('ana')
    const songFromOldDevice = buildSong({ id: 'antiga' })
    Reflect.deleteProperty(songFromOldDevice, 'mediaLinks')
    await runSync(token, null, {
      songs: [buildSong({ mediaLinks: ['https://youtu.be/dQw4w9WgXcQ', 'https://vimeo.com/1', 'https://open.spotify.com/intl-pt/track/4uLU6hMCjMI75M1A2tKUQC'] }), songFromOldDevice],
    })
    const otherDevice = await runSync(token, null)
    const mediaLinksById = Object.fromEntries(otherDevice.body.changes.songs.map((song: { id: string; mediaLinks: string[] }) => [song.id, song.mediaLinks]))
    expect(mediaLinksById).toEqual({
      'song-1': ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC'],
      antiga: [],
    })
  })

  it('um aparelho antigo, que não envia notas, continua sincronizando', async () => {
    const token = await registerUser('ana')
    const response = await sync(buildJsonRequest('/api/sync', { cursor: null, changes: { songs: [], preferences: [], setlists: [], setlistItems: [], deletions: [] } }, token))
    expect(response.status).toBe(200)
  })

  it('o andamento chega no outro aparelho e um aparelho antigo, que não envia andamento, não o apaga', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { preferences: [buildPreference({ tempo: 92, updatedAt: 2000 })] })
    const preferenceFromOldDevice = buildPreference({ capo: 2, updatedAt: 3000 })
    Reflect.deleteProperty(preferenceFromOldDevice, 'tempo')
    await runSync(token, null, { preferences: [preferenceFromOldDevice] })
    const otherDevice = await runSync(token, null)
    expect(otherDevice.body.changes.preferences).toEqual([buildPreference({ tempo: 92, capo: 2, updatedAt: 3000 })])
  })

  it('o compasso chega no outro aparelho e um aparelho antigo, que não envia compasso, não o apaga', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { preferences: [buildPreference({ beatsPerBar: 3, updatedAt: 2000 })] })
    const preferenceFromOldDevice = buildPreference({ capo: 2, updatedAt: 3000 })
    Reflect.deleteProperty(preferenceFromOldDevice, 'beatsPerBar')
    await runSync(token, null, { preferences: [preferenceFromOldDevice] })
    const otherDevice = await runSync(token, null)
    expect(otherDevice.body.changes.preferences).toEqual([buildPreference({ beatsPerBar: 3, capo: 2, updatedAt: 3000 })])
  })

  it('nunca guarda o texto de uma cifra do Cifra Club, mas guarda o de música própria', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { songs: [buildSong(), buildSong({ id: 'song-own', origin: 'own', sourceUrl: null, content: 'C  F\nminha letra' })] })
    const stored = await prisma.librarySong.findMany()
    expect(stored.find(song => song.id === 'song-1')?.content).toBeNull()
    expect(stored.find(song => song.id === 'song-own')?.content).toBe('C  F\nminha letra')
  })

  it('a escrita mais recente vence e a mais antiga é ignorada', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { preferences: [buildPreference({ transposeOffset: 2, updatedAt: 2000 })] })
    await runSync(token, null, { preferences: [buildPreference({ transposeOffset: -3, updatedAt: 1500 })] })
    expect((await prisma.songPreference.findFirstOrThrow()).transposeOffset).toBe(2)
    await runSync(token, null, { preferences: [buildPreference({ transposeOffset: 5, updatedAt: 3000 })] })
    expect((await prisma.songPreference.findFirstOrThrow()).transposeOffset).toBe(5)
  })

  it('exclusões viram aviso para os outros aparelhos e apagar o repertório apaga os itens', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { songs: [buildSong()], setlists: [buildSetlist()], setlistItems: [buildSetlistItem()] })
    const { body } = await runSync(token, null, {
      deletions: [
        { entity: 'song', id: 'song-1', deletedAt: 5000 },
        { entity: 'setlist', id: 'setlist-1', deletedAt: 5000 },
      ],
    })
    expect(body.changes.songs).toEqual([])
    expect(body.changes.deletions).toEqual(
      expect.arrayContaining([
        { entity: 'song', id: 'song-1', deletedAt: 5000 },
        { entity: 'setlist', id: 'setlist-1', deletedAt: 5000 },
        { entity: 'setlistItem', id: 'item-1', deletedAt: 5000 },
      ]),
    )
  })

  it('exclusão antiga não apaga edição mais nova, e edição nova traz de volta', async () => {
    const token = await registerUser('ana')
    await runSync(token, null, { setlists: [buildSetlist({ updatedAt: 3000 })] })
    await runSync(token, null, { deletions: [{ entity: 'setlist', id: 'setlist-1', deletedAt: 2000 }] })
    expect((await prisma.setlist.findFirstOrThrow()).deletedAt).toBeNull()
    await runSync(token, null, { deletions: [{ entity: 'setlist', id: 'setlist-1', deletedAt: 4000 }] })
    await runSync(token, null, { setlists: [buildSetlist({ name: 'Voltou', updatedAt: 5000 })] })
    expect(await prisma.setlist.findFirstOrThrow()).toMatchObject({ name: 'Voltou', deletedAt: null })
  })

  it('com cursor devolve só o que mudou depois dele', async () => {
    const token = await registerUser('ana')
    const first = await runSync(token, null, { songs: [buildSong()] })
    await new Promise(resolve => setTimeout(resolve, 2100))
    const second = await runSync(token, first.body.cursor)
    const nothingNew = await runSync(token, second.body.cursor)
    expect(nothingNew.body.changes.songs).toEqual([])
    await runSync(token, null, { songs: [buildSong({ id: 'song-2', title: 'Nova', updatedAt: 9000 })] })
    const afterChange = await runSync(token, second.body.cursor)
    expect(afterChange.body.changes.songs.map((song: { id: string }) => song.id)).toEqual(['song-2'])
  })

  it('uma pessoa não vê nem altera os dados de outra', async () => {
    const anaToken = await registerUser('ana')
    const brunoToken = await registerUser('bruno')
    await runSync(anaToken, null, { songs: [buildSong()], setlists: [buildSetlist()] })
    await runSync(brunoToken, null, {
      songs: [buildSong({ title: 'Sequestrada', updatedAt: 9999 })],
      setlists: [buildSetlist({ name: 'Sequestrado', updatedAt: 9999 })],
      setlistItems: [buildSetlistItem({ id: 'intruso' })],
      deletions: [{ entity: 'song', id: 'song-1', deletedAt: 9999 }],
    })
    expect(await prisma.librarySong.findFirstOrThrow()).toMatchObject({ title: 'Aquarela', deletedAt: null })
    expect((await prisma.setlist.findFirstOrThrow()).name).toBe('Bar do Zé')
    expect(await prisma.setlistItem.count()).toBe(0)
    const brunoPull = await runSync(brunoToken, null)
    expect(brunoPull.body.changes.songs).toEqual([])
    expect(brunoPull.body.changes.setlists).toEqual([])
  })

  it('recusa sem sessão e recusa formato inesperado', async () => {
    expect((await runSync('inventado', null)).status).toBe(401)
    const token = await registerUser('ana')
    const response = await sync(buildJsonRequest('/api/sync', { cursor: 'ontem', changes: {} }, token))
    expect(response.status).toBe(400)
    expect((await response.json()).error).toBe('O aparelho enviou dados de sincronização num formato inesperado. Atualize o app.')
  })
})
