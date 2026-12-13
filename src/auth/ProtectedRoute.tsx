import { useEffect, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { defaultLandingPath } from '../layout/navAccess'
import { LoadingSpinner } from '../shared/ui'

interface ProtectedRouteProps {
  children: ReactNode
  requiredPermissions?: string[]
}

export default function ProtectedRoute({ children, requiredPermissions = [] }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, hasPermission, user, hasRole } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const allowed = requiredPermissions.length === 0 || requiredPermissions.some((code) => hasPermission(code))

  useEffect(() => {
    if (isLoading) return
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location }, replace: true })
      return
    }
    if (!allowed) {
      navigate(defaultLandingPath({ user, hasRole, hasPermission }), { replace: true })
    }
  }, [isAuthenticated, isLoading, allowed, navigate, location, user, hasRole, hasPermission])

  if (isLoading || !isAuthenticated || !allowed) {
    return <LoadingSpinner />
  }
  return <>{children}</>
}
