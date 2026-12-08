export const PUBLIC_USER_SELECT = { id: true, email: true, username: true, artistName: true } as const

export type PublicUser = {
  id: string
  email: string
  username: string
  artistName: string
}
