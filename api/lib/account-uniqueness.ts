import { prisma } from './prisma'

export const TAKEN_USERNAME_MESSAGE = 'Este nome de usuário já existe: escolha outro'

type AccountIdentity = {
  email: string
  username: string
}

export async function findTakenAccountFields({ email, username }: AccountIdentity, exceptUserId?: string) {
  const otherUsers = exceptUserId ? { NOT: { id: exceptUserId } } : {}
  const [emailOwner, usernameOwner] = await Promise.all([
    prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' }, ...otherUsers }, select: { id: true } }),
    prisma.user.findFirst({ where: { username: { equals: username, mode: 'insensitive' }, ...otherUsers }, select: { id: true } }),
  ])
  return { isEmailTaken: Boolean(emailOwner), isUsernameTaken: Boolean(usernameOwner) }
}
