import type { AuthTokens } from '../types/auth.types'

/**
 * Single isolated storage key for Master Dashboard authentication.
 * Replaces the fragmented legacy OPD keys (authToken, jwt_token, token, etc.).
 */
const AUTH_STORAGE_KEY = 'welldone_auth_tokens'

/**
 * Retrieves the stored authentication tokens from localStorage.
 */
export const getStoredTokens = (): AuthTokens | null => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthTokens
    if (parsed && typeof parsed.access === 'string' && typeof parsed.refresh === 'string') {
      return parsed
    }
    return null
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
  return getStoredTokens()?.access ?? null
}

/**
 * Helper to retrieve only the refresh token.
 */
export const getStoredRefreshToken = (): string | null => {
  return getStoredTokens()?.refresh ?? null
}
