import { useLiveQuery } from 'dexie-react-hooks'
import { useLocation, useNavigate } from 'react-router'
import { countSetlistsWithSong } from '../database/setlists-repository'
import { deleteSong } from '../database/songs-repository'
import { closeTabsMatching } from '../stores/open-tabs-store'

export function useRemoveSong(songId: string) {
  const navigate = useNavigate()
  const location = useLocation()
  const setlistCount = useLiveQuery(() => countSetlistsWithSong(songId), [songId], 0)

  async function removeSong() {
    await deleteSong(songId)
    closeTabsMatching(tab => tab.path === `/musica/${songId}` || tab.path === `/estudio/${songId}`)
    const isShowingSong = location.pathname === `/musica/${songId}` || location.pathname === `/estudio/${songId}`
    if (isShowingSong) navigate('/', { replace: true })
  }

  return { setlistCount, removeSong }
}
