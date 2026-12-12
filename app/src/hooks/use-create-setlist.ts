import { useNavigate } from 'react-router'
import { createSetlist } from '../database/setlists-repository'

export function useCreateSetlist() {
  const navigate = useNavigate()
  return async function createAndOpenSetlist() {
    const setlist = await createSetlist()
    navigate(`/repertorios/${setlist.id}`)
  }
}
