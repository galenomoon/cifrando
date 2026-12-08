import { POST as login } from '@/app/api/auth/login/route'
import { POST as logout } from '@/app/api/auth/logout/route'
import { GET as readMe } from '@/app/api/auth/me/route'
import { POST as register } from '@/app/api/auth/register/route'
import { GET as checkUsername } from '@/app/api/auth/check-username/route'
import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'
import { describeWithDatabase, resetTestDatabase } from '../support/database'
import { buildAuthorizedRequest, buildJsonRequest } from '../support/requests'

const ANA = { email: 'Ana@Exemplo.com', username: '@Ana.Lima', artistName: 'Ana Lima', password: 'segredo123' }

async function registerAna() {
  const response = await register(buildJsonRequest('/api/auth/register', ANA))
  return (await response.json()) as { token: string; user: { id: string; email: string; username: string } }
}

describeWithDatabase('auth', () => {
  beforeEach(resetTestDatabase)
  afterAll(() => prisma.$disconnect())

  it('cadastra normalizando email e usuário e devolve um token', async () => {
    const response = await register(buildJsonRequest('/api/auth/register', ANA))
    expect(response.status).toBe(201)
    const body = await response.json()
    expect(body.user).toMatchObject({ email: 'ana@exemplo.com', username: 'ana.lima', artistName: 'Ana Lima' })
    expect(body.token).toEqual(expect.any(String))
    expect(body.user.password).toBeUndefined()
  })

  it('explica o campo inválido no cadastro', async () => {
    const response = await register(buildJsonRequest('/api/auth/register', { ...ANA, password: '123' }))
    expect(response.status).toBe(400)
    expect((await response.json()).fieldErrors).toEqual({ password: 'A senha precisa ter pelo menos 8 caracteres' })
  })

  it('não deixa repetir email nem usuário', async () => {
    await registerAna()
    const sameEmail = await register(buildJsonRequest('/api/auth/register', { ...ANA, username: 'outra' }))
    expect(sameEmail.status).toBe(409)
    expect((await sameEmail.json()).fieldErrors.email).toBe('Este email já tem conta: use “Entrar” com ele')
    const sameUsername = await register(buildJsonRequest('/api/auth/register', { ...ANA, email: 'outra@exemplo.com', username: 'ANA.LIMA' }))
    expect((await sameUsername.json()).fieldErrors.username).toBe('Este nome de usuário já existe: escolha outro')
  })

  it('entra com email em qualquer caixa e recusa senha errada', async () => {
    await registerAna()
    const wrong = await login(buildJsonRequest('/api/auth/login', { email: 'ana@exemplo.com', password: 'errada123' }))
    expect(wrong.status).toBe(401)
    expect((await wrong.json()).error).toBe('Email ou senha não conferem. Confira e tente de novo.')
    const right = await login(buildJsonRequest('/api/auth/login', { email: 'ANA@EXEMPLO.COM', password: 'segredo123' }))
    expect(right.status).toBe(200)
    expect((await right.json()).user.username).toBe('ana.lima')
  })

  it('identifica a pessoa pelo token e o logout encerra só aquele aparelho', async () => {
    const { token } = await registerAna()
    const secondDevice = await (await login(buildJsonRequest('/api/auth/login', { email: ANA.email, password: ANA.password }))).json()
    expect((await (await readMe(buildAuthorizedRequest('/api/auth/me', token))).json()).user.username).toBe('ana.lima')
    expect((await logout(buildAuthorizedRequest('/api/auth/logout', token, 'POST'))).status).toBe(204)
    expect((await readMe(buildAuthorizedRequest('/api/auth/me', token))).status).toBe(401)
    expect((await readMe(buildAuthorizedRequest('/api/auth/me', secondDevice.token))).status).toBe(200)
  })

  it('renova a sessão com o uso e recusa sessão vencida', async () => {
    const { token, user } = await registerAna()
    const dayAndHalfAgo = new Date(Date.now() - 36 * 60 * 60 * 1000)
    await prisma.session.updateMany({ where: { userId: user.id }, data: { lastUsedAt: dayAndHalfAgo } })
    await readMe(buildAuthorizedRequest('/api/auth/me', token))
    const renewed = await prisma.session.findFirstOrThrow({ where: { userId: user.id } })
    expect(renewed.lastUsedAt.getTime()).toBeGreaterThan(dayAndHalfAgo.getTime())
    expect(renewed.expiresAt.getTime()).toBeGreaterThan(Date.now() + 364 * 24 * 60 * 60 * 1000)
    await prisma.session.updateMany({ where: { userId: user.id }, data: { expiresAt: new Date(Date.now() - 1000) } })
    expect((await readMe(buildAuthorizedRequest('/api/auth/me', token))).status).toBe(401)
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0)
  })

  it('recusa token desconhecido ou ausente', async () => {
    expect((await readMe(buildAuthorizedRequest('/api/auth/me', 'inventado'))).status).toBe(401)
    expect((await readMe(new NextRequest('http://localhost/api/auth/me'))).status).toBe(401)
  })

  it('diz se o nome de usuário está livre e por quê', async () => {
    await registerAna()
    const taken = await checkUsername(new NextRequest('http://localhost/api/auth/check-username?username=Ana.Lima'))
    expect(await taken.json()).toEqual({ available: false, reason: 'Este nome de usuário já existe: escolha outro' })
    const invalid = await checkUsername(new NextRequest('http://localhost/api/auth/check-username?username=jo'))
    expect((await invalid.json()).available).toBe(false)
    const free = await checkUsername(new NextRequest('http://localhost/api/auth/check-username?username=bruno'))
    expect(await free.json()).toEqual({ available: true })
  })
})
