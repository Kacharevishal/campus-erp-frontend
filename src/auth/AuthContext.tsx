import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { UserInfo } from '../types/auth'
import * as api from '../api/client'

interface AuthState {
  user: UserInfo | null
  accessToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  roles: string[]
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  hasRole: (role: string) => boolean
  hasPermission: (code: string) => boolean
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function getRefreshToken(): string | null {
  try {
    return typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null)
  const [accessToken, setAccessTokenState] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const logoutRef = useRef<() => void>(() => {})

  const persistAndSetAuth = useCallback((token: string | null, userData: UserInfo | null) => {
    api.setAccessToken(token)
    setAccessTokenState(token)
    setUser(userData)
    try {
      if (!token && typeof window !== 'undefined') localStorage.removeItem('refreshToken')
    } catch {
      // ignore
    }
  }, [])

  const clearLocalSession = useCallback(() => {
    persistAndSetAuth(null, null)
  }, [persistAndSetAuth])

  const logout = useCallback(() => {
    void api.logout()
    clearLocalSession()
  }, [clearLocalSession])

  logoutRef.current = logout

  useEffect(() => {
    api.setOnTokenUpdate((token) => setAccessTokenState(token))
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const handleSessionExpired = () => logoutRef.current()
    window.addEventListener('auth:session-expired', handleSessionExpired)
    return () => window.removeEventListener('auth:session-expired', handleSessionExpired)
  }, [])

  useEffect(() => {
    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      setIsLoading(false)
      return
    }
    let cancelled = false
    api
      .refreshAuth()
      .then((data) => {
        if (cancelled) return
        if (data) persistAndSetAuth(data.accessToken, data.user)
        else localStorage.removeItem('refreshToken')
      })
      .catch(() => {
        // Network failure keeps the stored refresh token for the next reload.
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [persistAndSetAuth])

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.login(email, password)
      try {
        localStorage.setItem('refreshToken', res.refreshToken)
      } catch {
        // ignore
      }
      persistAndSetAuth(res.accessToken, res.user)
    },
    [persistAndSetAuth],
  )

  const hasRole = useCallback(
    (role: string) => {
      const prefixed = role.startsWith('ROLE_') ? role : `ROLE_${role}`
      return user?.roles?.includes(prefixed) ?? false
    },
    [user],
  )

  const hasPermission = useCallback((code: string) => user?.permissions?.includes(code) ?? false, [user])

  const refreshUser = useCallback(async () => {
    setUser(await api.getMe())
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      isAuthenticated: !!user && !!accessToken,
      isLoading,
      roles: user?.roles ?? [],
      login,
      logout,
      hasRole,
      hasPermission,
      refreshUser,
    }),
    [user, accessToken, isLoading, login, logout, hasRole, hasPermission, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('AuthProvider is missing')
  }
  return value
}
