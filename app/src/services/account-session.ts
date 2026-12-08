export type AccountUser = {
  id: string
  email: string
  username: string
  artistName: string
}

export type AccountSession = {
  token: string
  user: AccountUser
}
