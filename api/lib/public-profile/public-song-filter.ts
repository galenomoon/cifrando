export const SHAREABLE_SONG_FILTER = { origin: 'own', deletedAt: null } as const

export const PUBLIC_SONG_FILTER = { ...SHAREABLE_SONG_FILTER, visibility: 'public' } as const
