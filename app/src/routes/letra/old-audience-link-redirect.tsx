import { Navigate, useParams } from 'react-router'

export function OldAudienceLinkRedirect() {
  const { token = '' } = useParams()
  return <Navigate to={`/letra/${token}`} replace />
}
