import { NextRequest } from 'next/server'
import { GET as readAudienceSetlist } from '@/app/api/public/audience/[token]/route'
import { DELETE as disableAudienceLink, POST as createAudienceLink } from '@/app/api/setlists/[setlistId]/audience/route'
import { prisma } from '@/lib/prisma'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import { buildAuthorizedRequest } from '../support/requests'
import { addMemberByUsername } from '../support/shared-setlist-requests'
import { buildSetlist, buildSetlistItem, buildSong, registerUser, runSync } from '../support/sync-fixtures'

const setlistParams = { params: Promise.resolve({ setlistId: 'setlist-1' }) }

async function openAudienceLink(token: string) {
  const response = await readAudienceSetlist(new NextRequest(`http://localhost/api/public/audience/${token}`), { params: Promise.resolve({ token }) })
  return { status: response.status, body: await response.json() }
}

async function createShow() {
  const anaToken = await registerUser('ana')
  const brunoToken = await registerUser('bruno')
  await runSync(anaToken, null, {
    songs: [
      buildSong({ id: 'propria', origin: 'own', sourceUrl: null, title: 'Maré', content: '[Verso]\nC  G\nnuma onda\n// devagar' }),
      buildSong({ id: 'do-cifra-club', title: 'Aquarela' }),
    ],
    setlists: [buildSetlist()],
    setlistItems: [
      buildSetlistItem({ id: 'item-1', songId: 'propria', position: 'V' }),
      buildSetlistItem({ id: 'intervalo', kind: 'break', songId: null, label: 'Intervalo', position: 'W' }),
      buildSetlistItem({ id: 'item-2', songId: 'do-cifra-club', position: 'X' }),
      buildSetlistItem({ id: 'item-3', songId: 'sumiu', position: 'Y' }),
    ],
  })
  await addMemberByUsername(anaToken, 'setlist-1', 'bruno', 'editor')
  return { anaToken, brunoToken }
}

describeWithDatabase('link do repertório para a plateia', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('abre sem conta, na ordem do show, só com a letra', async () => {
    const { anaToken } = await createShow()
    const created = await createAudienceLink(buildAuthorizedRequest('/x', anaToken, 'POST'), setlistParams)
    expect(created.status).toBe(201)
    const { token } = await created.json()
    expect(await (await createAudienceLink(buildAuthorizedRequest('/x', anaToken, 'POST'), setlistParams)).json()).toEqual({ token })
    expect(await openAudienceLink(token)).toEqual({
      status: 200,
      body: {
        setlist: {
          name: 'Bar do Zé',
          eventDate: '2026-12-14',
          items: [
            { id: 'item-1', kind: 'song', title: 'Maré', artist: 'Toquinho', lyrics: '[Verso]\nnuma onda' },
            { id: 'intervalo', kind: 'break', label: 'Intervalo' },
            { id: 'item-2', kind: 'song', title: 'Aquarela', artist: 'Toquinho', lyrics: '' },
          ],
        },
      },
    })
  })

  it('só o dono cria ou desativa, e link desativado deixa de abrir', async () => {
    const { anaToken, brunoToken } = await createShow()
    expect((await createAudienceLink(new NextRequest('http://localhost/x', { method: 'POST' }), setlistParams)).status).toBe(401)
    expect((await createAudienceLink(buildAuthorizedRequest('/x', brunoToken, 'POST'), setlistParams)).status).toBe(403)
    const { token } = await (await createAudienceLink(buildAuthorizedRequest('/x', anaToken, 'POST'), setlistParams)).json()
    expect((await disableAudienceLink(buildAuthorizedRequest('/x', brunoToken, 'DELETE'), setlistParams)).status).toBe(403)
    expect((await disableAudienceLink(buildAuthorizedRequest('/x', anaToken, 'DELETE'), setlistParams)).status).toBe(204)
    expect(await openAudienceLink(token)).toEqual({ status: 404, body: { error: 'Este link não vale mais: peça um novo para quem montou o repertório' } })
  })
})
