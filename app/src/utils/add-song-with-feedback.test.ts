import { beforeEach, describe, expect, it } from 'vitest'
import { listSetlistItems } from '../database/setlists-repository'
import { readCurrentToast } from '../stores/toast-store'
import { resetDatabase } from '../test/reset-database'
import { seedShow } from '../test/seed-setlist'
import { addSongToSetlistWithFeedback } from './add-song-with-feedback'

describe('Adicionar música com aviso', () => {
  beforeEach(resetDatabase)

  it('avisa quando a música já está no repertório e não duplica', async () => {
    const { setlist, songs } = await seedShow()
    await addSongToSetlistWithFeedback(setlist, songs[0].id, 'Primeira')
    expect(readCurrentToast()?.message).toBe('Primeira já está em Bar do Zé')
    expect(await listSetlistItems(setlist.id)).toHaveLength(4)
  })
})
