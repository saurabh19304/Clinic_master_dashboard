import type { AuthTokens } from '../types/auth.types'

/**
 * Single isolated storage key for Master Dashboard authentication.
 * Replaces the fragmented legacy OPD keys (authToken, jwt_token, token, etc.).
 */
const AUTH_STORAGE_KEY = 'welldone_auth_tokens'

/**
 * Normalizes raw stored tokens into the canonical AuthTokens structure.
 */
const normalizeStoredTokens = (parsed: Record<string, unknown>): AuthTokens | null => {
  const access = (parsed.access_token || parsed.access) as string | undefined
  const refresh = (parsed.refresh_token || parsed.refresh) as string | undefined

  if (!access || typeof access !== 'string') {
    return null
  }

  const cleanRefresh = typeof refresh === 'string' && refresh.length > 0 ? refresh : ''

  return {
    access_token: access,
    refresh_token: cleanRefresh || null,
    token_type: 'Bearer',
    expires_in: typeof parsed.expires_in === 'number' ? parsed.expires_in : 86400,
    access,
    refresh: cleanRefresh,
  }
}

/**
 * Retrieves the stored authentication tokens from localStorage.
 */
export const getStoredTokens = (): AuthTokens | null => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Record<string, unknown>
    return normalizeStoredTokens(parsed)
  } catch (err) {
    console.warn('[auth.storage] Failed to parse stored tokens:', err)
    return null
  }
}

/**
 * Persists the authentication tokens into localStorage under the single key.
 */
export const setStoredTokens = (tokens: AuthTokens): void => {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(tokens))
  } catch (err) {
    console.error('[auth.storage] Failed to save tokens:', err)
  }
}

/**
 * Completely purges stored authentication tokens from localStorage.
 */
export const clearStoredTokens = (): void => {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY)
  } catch (err) {
    console.error('[auth.storage] Failed to clear tokens:', err)
  }
}

/**
 * Helper to retrieve only the access token.
 */
export const getStoredAccessToken = (): string | null => {
  return getStoredTokens()?.access_token ?? null
}

/**
 * Helper to retrieve only the refresh token.
 */
export const getStoredRefreshToken = (): string | null => {
  return getStoredTokens()?.refresh_token ?? null
}
