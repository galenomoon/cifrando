export const AVATAR_VERSION_SELECT = { avatar: { select: { updatedAt: true } } } as const

type UserWithAvatarVersion = {
  username: string
  avatar: { updatedAt: Date } | null
}

export function buildAvatarPath({ username, avatar }: UserWithAvatarVersion) {
  if (!avatar) return null
  return `/api/public/users/${encodeURIComponent(username)}/avatar?v=${avatar.updatedAt.getTime()}`
}
