import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { HomePage } from '../schools/HomePage'
import { defaultLandingPath } from './navAccess'

export default function HomeRoute() {
  const { user, hasRole, hasPermission } = useAuth()
  if (hasRole('SUPER_ADMIN') && user?.schoolId == null) {
    return <Navigate to={defaultLandingPath({ user, hasRole, hasPermission })} replace />
  }
  return <HomePage />
}
