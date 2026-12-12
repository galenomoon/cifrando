import type { PublicProfileLink } from '@cifrando/core'

export type AccountUser = {
  id: string
  email: string
  username: string
  artistName: string
  avatarUrl?: string | null
  profileLinks?: PublicProfileLink[]
}

export type AccountSession = {
  token: string
  user: AccountUser
}
