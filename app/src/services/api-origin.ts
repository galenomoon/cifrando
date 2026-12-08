export const API_ORIGIN: string = import.meta.env.VITE_API_ORIGIN ?? ''

export function buildApiUrl(path: string) {
  return `${API_ORIGIN}${path}`
}
