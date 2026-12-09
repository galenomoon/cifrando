export function buildProfilePath(username: string) {
  return `/u/${encodeURIComponent(username)}`
}
