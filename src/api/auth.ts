import type { AuthResponse } from '../types/auth'
import { API_BASE, apiFetch, messageFromErrorBody, withRequestId } from './http'

export async function login(loginId: string, password: string): Promise<AuthResponse> {
  const id = loginId.trim()
  const body = id.includes('@') ? { email: id, password } : { phone: id, password }
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: withRequestId({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>
    throw new Error(messageFromErrorBody(body, res))
  }
  return res.json()
}

export async function getMe(): Promise<AuthResponse['user']> {
  const result = await apiFetch<AuthResponse['user']>('/auth/me')
  if (!result.ok) throw new Error(result.error.status === 401 ? 'Unauthorized' : 'Request failed')
  return result.data
}

/** Best-effort server logout; always clears the stored refresh token. */
export async function logout(): Promise<void> {
  let refreshToken: string | null = null
  try {
    refreshToken = localStorage.getItem('refreshToken')
  } catch {
    // ignore
  }
  if (refreshToken) {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: withRequestId({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ refreshToken }),
      })
    } catch {
      // best-effort: local session is cleared regardless
    }
  }
  try {
    localStorage.removeItem('refreshToken')
  } catch {
    // ignore
  }
}
