import { NextResponse } from 'next/server'
import { prisma } from '../prisma'
import { SHAREABLE_SONG_FILTER } from '../public-profile/public-song-filter'

export async function requireSongAuthor(songId: string, userId: string) {
  const song = await prisma.librarySong.findFirst({ where: { id: songId, ...SHAREABLE_SONG_FILTER }, select: { userId: true } })
  if (!song) return NextResponse.json({ error: 'Esta música ainda não chegou ao servidor. Espere sincronizar e tente de novo.' }, { status: 404 })
  if (song.userId !== userId) return NextResponse.json({ error: 'Só quem escreveu a música pode convidar pessoas' }, { status: 403 })
  return null
}
