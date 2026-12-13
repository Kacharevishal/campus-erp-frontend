import type { AuthResponse } from '../types/auth'

const API_BASE = '/api/v1'
const REQUEST_ID_HEADER = 'X-Request-Id'

let accessToken: string | null = null
let onTokenUpdate: ((token: string | null) => void) | null = null

function newRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function withRequestId(headers: HeadersInit = {}, requestId: string = newRequestId()): Record<string, string> {
  const merged: Record<string, string> = {
    [REQUEST_ID_HEADER]: requestId,
  }
  const source = new Headers(headers)
  source.forEach((value, key) => {
    merged[key] = value
  })
  return merged
}

export function setAccessToken(token: string | null) {
  accessToken = token
  onTokenUpdate?.(token)
}

export function getAccessToken(): string | null {
  return accessToken
}

export function setOnTokenUpdate(callback: (token: string | null) => void) {
  onTokenUpdate = callback
}

function clearSession() {
  setAccessToken(null)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth:session-expired'))
  }
}

const DEFAULT_TIMEOUT_MS = 60_000
const UPLOAD_TIMEOUT_MS = 180_000

/** The server could not be reached or failed (5xx / network). The session is still valid. */
export class TransientAuthError extends Error {
  constructor(message = 'Server is temporarily unavailable. Please try again.') {
    super(message)
    this.name = 'TransientAuthError'
  }
}

function readRefreshToken(): string | null {
  try {
    return localStorage.getItem('refreshToken')
  } catch {
    return null
  }
}

let refreshInFlight: Promise<AuthResponse | null> | null = null

async function postRefresh(refreshToken: string): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20_000)
  try {
    return await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: withRequestId({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ refreshToken }),
      signal: controller.signal,
    })
  } catch {
    throw new TransientAuthError()
  } finally {
    clearTimeout(timer)
  }
}

async function doRefresh(): Promise<AuthResponse | null> {
  const sent = readRefreshToken()
  if (!sent) return null
  let res = await postRefresh(sent)
  if (res.status === 400 || res.status === 401 || res.status === 403) {
    // Another tab may have stored a newer token while this request was in flight.
    const latest = readRefreshToken()
    if (latest && latest !== sent) {
      res = await postRefresh(latest)
    }
  }
  if (res.status === 400 || res.status === 401 || res.status === 403) return null
  if (!res.ok) throw new TransientAuthError()
  const data: AuthResponse = await res.json()
  setAccessToken(data.accessToken)
  localStorage.setItem('refreshToken', data.refreshToken)
  return data
}

/**
 * Exchanges the stored refresh token. Returns null only when the token is invalid or missing.
 * Throws TransientAuthError for network and server failures, so callers keep the session.
 * Concurrent callers share one request.
 */
export async function refreshAuth(): Promise<AuthResponse | null> {
  if (!refreshInFlight) {
    refreshInFlight = doRefresh().finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
}

async function refreshAccessToken(): Promise<string | null> {
  const data = await refreshAuth()
  return data?.accessToken ?? null
}

type FetchOpts = RequestInit & { json?: boolean }

/** One 401 retry for all authenticated calls. Never logs out on server or network errors. */
async function authorizedFetch(path: string, options: FetchOpts = {}): Promise<Response> {
  const { json = false, ...init } = options
  const requestId = newRequestId()
  const timeoutMs = init.body instanceof FormData ? UPLOAD_TIMEOUT_MS : DEFAULT_TIMEOUT_MS
  const doFetch = async (token: string | null) => {
    const headers = withRequestId(
      {
        ...(json ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
      requestId,
    )
    if (token) headers['Authorization'] = `Bearer ${token}`
    if (init.body instanceof FormData) {
      delete headers['Content-Type']
    }
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    const caller = init.signal
    if (caller) {
      if (caller.aborted) controller.abort()
      else caller.addEventListener('abort', () => controller.abort(), { once: true })
    }
    try {
      return await fetch(`${API_BASE}${path}`, { ...init, headers, signal: controller.signal })
    } catch (err) {
      if (caller?.aborted) throw err
      if (controller.signal.aborted) {
        throw new Error('The request timed out. Please try again.')
      }
      throw err
    } finally {
      clearTimeout(timer)
    }
  }

  const tokenAtSend = accessToken
  let res = await doFetch(tokenAtSend)
  if (res.status === 401) {
    // Another request may have already refreshed; retry with the current token
    // without starting a second refresh (avoids logging out on a rotated refresh token).
    const current = getAccessToken()
    if (current != null && current !== tokenAtSend) {
      res = await doFetch(current)
    } else {
      let newToken: string | null
      try {
        newToken = await refreshAccessToken()
      } catch (err) {
        if (err instanceof TransientAuthError) throw err
        throw new TransientAuthError()
      }
      if (newToken) {
        res = await doFetch(newToken)
      } else {
        clearSession()
      }
    }
  }
  return res
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<{ data: T; ok: true } | { error: Response; ok: false }> {
  const res = await authorizedFetch(path, { ...options, json: true })
  if (!res.ok) return { ok: false, error: res }
  const data = (await res.json().catch(() => ({}))) as T
  return { ok: true, data }
}

export function messageFromErrorBody(body: Record<string, unknown>, res: Response): string {
  const pick = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : '')
  return (
    pick(body.message) ||
    pick(body.detail) ||
    (pick(body.title) && body.title !== 'Bad Request' ? pick(body.title) : '') ||
    pick(body.error) ||
    (res.statusText && res.statusText !== '' ? res.statusText : '') ||
    `Request failed (${res.status})`
  )
}

export async function handleOk<T>(result: { ok: true; data: T } | { ok: false; error: Response }): Promise<T> {
  if (!result.ok) {
    const res = result.error
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>
    throw new Error(messageFromErrorBody(body, res))
  }
  return result.data
}

/** Returns null when the resource is missing. Other failures throw. */
export async function fetchBlobOrNull(path: string): Promise<Blob | null> {
  const res = await authorizedFetch(path)
  if (res.status === 404) return null
  if (res.status === 401 && !getAccessToken()) {
    throw new Error('Unauthorized')
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `Request failed (${res.status})`)
  }
  return res.blob()
}

export async function fetchBinary(path: string): Promise<Blob> {
  const res = await authorizedFetch(path)
  if (res.status === 401 && !getAccessToken()) {
    throw new Error('Unauthorized')
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    let message = text || `Request failed (${res.status})`
    try {
      const body = JSON.parse(text) as Record<string, unknown>
      message = messageFromErrorBody(body, res)
    } catch {
      // keep raw text when body is not JSON
    }
    throw new Error(message)
  }
  return res.blob()
}

function parseFilenameFromContentDisposition(cd: string | null): string | null {
  if (!cd) return null
  const utf8 = /filename\*=UTF-8''([^;\n]+)/i.exec(cd)
  if (utf8) {
    try {
      return decodeURIComponent(utf8[1].trim())
    } catch {
      /* ignore */
    }
  }
  const quoted = /filename="([^"]+)"/i.exec(cd)
  if (quoted) return quoted[1]
  const plain = /filename=([^;\n]+)/i.exec(cd)
  if (plain) return plain[1].trim().replace(/^"+|"+$/g, '')
  return null
}

export async function fetchDownload(
  path: string,
  fallbackFilename: string,
): Promise<{ blob: Blob; filename: string }> {
  const res = await authorizedFetch(path)
  if (res.status === 401 && !getAccessToken()) {
    throw new Error('Unauthorized')
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || 'Request failed')
  }
  const contentType = res.headers.get('Content-Type')
  const raw = await res.blob()
  const blob =
    contentType && contentType !== raw.type
      ? new Blob([raw], { type: contentType.split(';')[0].trim() })
      : raw
  const name = parseFilenameFromContentDisposition(res.headers.get('Content-Disposition'))
  return { blob, filename: name ?? fallbackFilename }
}

export async function fetchPdf(path: string): Promise<{ blob: Blob; filename: string }> {
  return fetchDownload(path, 'download.pdf')
}

export async function fetchMultipart<T>(path: string, formData: FormData): Promise<T> {
  const res = await authorizedFetch(path, { method: 'POST', body: formData })
  if (res.status === 401 && !getAccessToken()) {
    throw new Error('Unauthorized')
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>
    throw new Error(messageFromErrorBody(body, res))
  }
  return (await res.json()) as T
}

export function buildPageParams(page: number, size: number) {
  return `?page=${page}&size=${size}`
}

export { API_BASE }
