import { extractAudienceLyrics } from '@cifrando/core'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

type AudienceItem = { id: string; kind: 'break'; label: string } | { id: string; kind: 'song'; title: string; artist: string; lyrics: string }

type AudienceContext = {
  params: Promise<{ token: string }>
}

export async function GET(_request: NextRequest, { params }: AudienceContext) {
  const { token } = await params
  const setlist = await prisma.setlist.findFirst({
    where: { audienceToken: token, deletedAt: null },
    select: { name: true, eventDate: true, items: { where: { deletedAt: null }, orderBy: { position: 'asc' }, select: { id: true, kind: true, label: true, songId: true } } },
  })
  if (!setlist) return NextResponse.json({ error: 'Este link não vale mais: peça um novo para quem montou o repertório' }, { status: 404 })
  const songIds = setlist.items.flatMap(item => (item.songId ? [item.songId] : []))
  const songs = await prisma.librarySong.findMany({ where: { id: { in: songIds }, deletedAt: null }, select: { id: true, title: true, artist: true, content: true } })
  const songsById = new Map(songs.map(song => [song.id, song]))
  const items = setlist.items.flatMap((item): AudienceItem[] => {
    if (item.kind === 'break') return [{ id: item.id, kind: 'break', label: item.label }]
    const song = item.songId ? songsById.get(item.songId) : undefined
    if (!song) return []
    return [{ id: item.id, kind: 'song', title: song.title, artist: song.artist, lyrics: extractAudienceLyrics(song.content ?? '') }]
  })
  return NextResponse.json({ setlist: { name: setlist.name, eventDate: setlist.eventDate, items } })
}
