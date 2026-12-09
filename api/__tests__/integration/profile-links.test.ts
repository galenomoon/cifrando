import { NextRequest } from 'next/server'
import { PUT as saveLinks } from '@/app/api/account/links/route'
import { GET as readProfile } from '@/app/api/public/users/[username]/route'
import { prisma } from '@/lib/prisma'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import { buildJsonRequest } from '../support/requests'
import { registerUser } from '../support/sync-fixtures'

function sendLinks(token: string | undefined, links: unknown) {
  return saveLinks(buildJsonRequest('/api/account/links', { links }, token, 'PUT'))
}

async function readProfileLinks(username: string) {
  const response = await readProfile(new NextRequest(`http://localhost/api/public/users/${username}`), { params: Promise.resolve({ username }) })
  return (await response.json()).profile.links
}

describeWithDatabase('links do perfil', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('guarda só o identificador e mostra o link reconstruído, sem rastreio', async () => {
    const token = await registerUser('galeno')
    const response = await sendLinks(token, ['https://soundcloud.com/Galeno', 'https://www.instagram.com/galeno/?igsh=rastreio'])
    expect(response.status).toBe(200)
    const expectedLinks = [
      { platform: 'instagram', url: 'https://www.instagram.com/galeno' },
      { platform: 'soundcloud', url: 'https://soundcloud.com/galeno' },
    ]
    expect((await response.json()).links).toEqual(expectedLinks)
    expect(await readProfileLinks('galeno')).toEqual(expectedLinks)
    expect(await prisma.profileLink.findMany({ select: { identifier: true }, orderBy: { platform: 'asc' } })).toEqual([{ identifier: 'galeno' }, { identifier: 'galeno' }])
  })

  it('recusa link que finge ser de uma plataforma e não muda nada', async () => {
    const token = await registerUser('galeno')
    await sendLinks(token, ['https://www.instagram.com/galeno'])
    const response = await sendLinks(token, ['https://www.instagram.com/galeno', 'https://instagram.com.golpe.io/galeno'])
    expect(response.status).toBe(400)
    expect((await response.json()).error).toMatch(/não é de nenhuma plataforma aceita/)
    expect(await readProfileLinks('galeno')).toEqual([{ platform: 'instagram', url: 'https://www.instagram.com/galeno' }])
  })

  it('recusa http e formato inválido', async () => {
    const token = await registerUser('galeno')
    expect((await (await sendLinks(token, ['http://www.instagram.com/galeno'])).json()).error).toBe('O link precisa começar com https://')
    expect((await sendLinks(token, 'https://www.instagram.com/galeno')).status).toBe(400)
    expect((await sendLinks(token, ['x'.repeat(501)])).status).toBe(400)
  })

  it('apagar todos deixa o perfil sem links', async () => {
    const token = await registerUser('galeno')
    await sendLinks(token, ['https://www.instagram.com/galeno'])
    await sendLinks(token, [])
    expect(await readProfileLinks('galeno')).toEqual([])
  })

  it('exige login', async () => {
    expect((await sendLinks(undefined, [])).status).toBe(401)
  })
})
