import { addBreakToSetlist, addSongToSetlist, createSetlist } from '../database/setlists-repository'
import { saveImportedSong } from '../database/songs-repository'

export async function seedSong(title: string, originalKey = 'G', content = 'G  D\nletra de exemplo') {
  const slug = title.toLowerCase().replace(/\s+/g, '-')
  return saveImportedSong({ sourceUrl: `https://www.cifraclub.com.br/artista/${slug}/`, title, artist: 'Artista', originalKey, content })
}

export async function seedShow() {
  const setlist = await createSetlist('Bar do Zé')
  const first = await seedSong('Primeira', 'G', '[Verso]\nG  D\nprimeira letra')
  const second = await seedSong('Segunda', 'Am', 'Am  E\nsegunda letra')
  const third = await seedSong('Terceira', 'C', 'C  F\nterceira letra')
  await addSongToSetlist(setlist.id, first.id)
  await addSongToSetlist(setlist.id, second.id)
  await addBreakToSetlist(setlist.id, 'Set 2')
  await addSongToSetlist(setlist.id, third.id)
  return { setlist, songs: [first, second, third] }
}
