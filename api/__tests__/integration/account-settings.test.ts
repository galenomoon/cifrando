import { PATCH as updateAccount } from '@/app/api/account/route'
import { PUT as changePassword } from '@/app/api/account/password/route'
import { POST as login } from '@/app/api/auth/login/route'
import { GET as readMe } from '@/app/api/auth/me/route'
import { POST as register } from '@/app/api/auth/register/route'
import { prisma } from '@/lib/prisma'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import { buildAuthorizedRequest, buildJsonRequest } from '../support/requests'

const ANA = { email: 'ana@exemplo.com', username: 'ana', artistName: 'Ana Lima', password: 'segredo123' }
const BIA = { email: 'bia@exemplo.com', username: 'bia', artistName: 'Bia', password: 'segredo123' }

async function registerPerson(person: typeof ANA) {
  const response = await register(buildJsonRequest('/api/auth/register', person))
  return ((await response.json()) as { token: string }).token
}

function sendProfile(token: string | undefined, profile: unknown) {
  return updateAccount(buildJsonRequest('/api/account', profile, token, 'PATCH'))
}

function sendPasswordChange(token: string, change: unknown) {
  return changePassword(buildJsonRequest('/api/account/password', change, token, 'PUT'))
}

describeWithDatabase('ajustes da conta', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('muda nome artístico, usuário e email normalizando', async () => {
    const token = await registerPerson(ANA)
    const response = await sendProfile(token, { artistName: ' Ana L. ', username: '@Ana.Lima', email: 'ANA.LIMA@exemplo.com' })
    expect(response.status).toBe(200)
    expect((await response.json()).user).toMatchObject({ artistName: 'Ana L.', username: 'ana.lima', email: 'ana.lima@exemplo.com' })
    expect((await (await readMe(buildAuthorizedRequest('/api/auth/me', token))).json()).user.username).toBe('ana.lima')
  })

  it('mantém o próprio usuário e email e recusa os de outra conta', async () => {
    const token = await registerPerson(ANA)
    await registerPerson(BIA)
    expect((await sendProfile(token, { artistName: 'Ana', username: 'ANA', email: ANA.email })).status).toBe(200)
    const takenUsername = await sendProfile(token, { artistName: 'Ana', username: 'bia', email: ANA.email })
    expect(takenUsername.status).toBe(409)
    expect((await takenUsername.json()).fieldErrors.username).toBe('Este nome de usuário já existe: escolha outro')
    const takenEmail = await sendProfile(token, { artistName: 'Ana', username: 'ana', email: 'BIA@exemplo.com' })
    expect((await takenEmail.json()).fieldErrors.email).toBe('Este email já é de outra conta: use um email só seu')
  })

  it('explica o campo inválido e exige sessão', async () => {
    const token = await registerPerson(ANA)
    const invalid = await sendProfile(token, { artistName: '', username: 'ana', email: ANA.email })
    expect((await invalid.json()).fieldErrors).toEqual({ artistName: 'Informe o nome que aparece nas suas composições' })
    expect((await sendProfile(undefined, ANA)).status).toBe(401)
  })

  it('troca a senha conferindo a atual e encerra os outros aparelhos', async () => {
    const token = await registerPerson(ANA)
    const otherDevice = (await (await login(buildJsonRequest('/api/auth/login', { email: ANA.email, password: ANA.password }))).json()).token
    const wrong = await sendPasswordChange(token, { currentPassword: 'errada123', newPassword: 'novasenha1' })
    expect(wrong.status).toBe(403)
    expect((await wrong.json()).fieldErrors.currentPassword).toBe('A senha atual não confere: confira e tente de novo')
    expect((await sendPasswordChange(token, { currentPassword: ANA.password, newPassword: 'novasenha1' })).status).toBe(204)
    expect((await readMe(buildAuthorizedRequest('/api/auth/me', token))).status).toBe(200)
    expect((await readMe(buildAuthorizedRequest('/api/auth/me', otherDevice))).status).toBe(401)
    expect((await login(buildJsonRequest('/api/auth/login', { email: ANA.email, password: 'novasenha1' }))).status).toBe(200)
  })
})
