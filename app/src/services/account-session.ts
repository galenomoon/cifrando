export type AccountUser = {
  id: string
  email: string
  username: string
  artistName: string
  avatarUrl?: string | null
}

export type AccountSession = {
  token: string
  user: AccountUser
}
