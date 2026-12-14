import { Navigate, useParams } from 'react-router'
import { buildSongEditPath } from '../../utils/build-song-path'

export function EstudioPage() {
  const { songId = '' } = useParams()
  return <Navigate to={buildSongEditPath(songId)} replace />
}
