// ─────────────────────────────────────────────────────────────
//  Heartlight Collective — Heartlightia Shared Auth Client
//  Talks to https://auth.heartlightia.com with credentials included
//  Co-created with Zaria Morphoenix
// ─────────────────────────────────────────────────────────────

const AUTH_BASE_URL = import.meta.env.VITE_AUTH_BASE_URL || 'https://auth.heartlightia.com'

export interface HeartlightUser {
  id: string
  email: string
  name?: string
  cesProfileId?: string
}

export interface HeartlightSession {
  id: string
  createdAt: string
  expiresAt: string
}

export interface HeartlightMeResponse {
  success: boolean
  user?: HeartlightUser
  session?: HeartlightSession
  error?: string
}

export interface MagicLinkResponse {
  success: boolean
  message?: string
  error?: string
}

export class HeartlightAuthError extends Error {
  status: number
  constructor(message: string, status = 0) {
    super(message)
    this.status = status
  }
}

async function authRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${AUTH_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  let data: unknown
  const text = await res.text()
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    data = { raw: text }
  }

  if (!res.ok) {
    const message =
      typeof data === 'object' && data && 'error' in data
        ? String((data as { error?: string }).error)
        : `${res.status} ${res.statusText}`
    throw new HeartlightAuthError(message, res.status)
  }

  return data as T
}

/** Request a magic link email from the shared auth service */
export async function requestMagicLink(email: string, returnTo?: string): Promise<MagicLinkResponse> {
  return authRequest('/api/auth/magic-link', {
    method: 'POST',
    body: JSON.stringify({ email, returnTo: returnTo || window.location.origin + '/auth/callback' }),
  })
}

/** Fetch the currently signed-in Heartlight user using the shared session cookie */
export async function fetchHeartlightMe(): Promise<HeartlightMeResponse> {
  return authRequest('/api/user/me')
}

/** Bind a C.E.S. profile to the currently signed-in Heartlight user */
export async function bindCesToHeartlightUser(cesProfileId: string): Promise<HeartlightMeResponse> {
  return authRequest('/api/user/bind-ces', {
    method: 'PATCH',
    body: JSON.stringify({ cesProfileId }),
  })
}

/** Refresh the shared session cookie (extends expiry) */
export async function refreshHeartlightSession(): Promise<HeartlightMeResponse> {
  return authRequest('/api/session/refresh', { method: 'POST' })
}

/** Sign out from the shared auth service and clear the cookie */
export async function signOutHeartlight(): Promise<{ success: boolean; message?: string }> {
  return authRequest('/api/auth/sign-out', { method: 'POST' })
}
