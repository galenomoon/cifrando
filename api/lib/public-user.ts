import { AVATAR_VERSION_SELECT, buildAvatarPath } from './avatar-path'

export const PUBLIC_USER_SELECT = { id: true, email: true, username: true, artistName: true, ...AVATAR_VERSION_SELECT } as const

type SelectedPublicUser = {
  id: string
  email: string
  username: string
  artistName: string
  avatar: { updatedAt: Date } | null
}

export function toAccountUser(user: SelectedPublicUser) {
  return { id: user.id, email: user.email, username: user.username, artistName: user.artistName, avatarUrl: buildAvatarPath(user) }
}
