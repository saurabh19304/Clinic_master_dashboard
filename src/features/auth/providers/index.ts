import type { AuthProvider } from '../types/auth.types'
import { realAuthProvider } from './realAuthProvider'
import { mockAuthProvider } from './mockAuthProvider'

/**
 * Returns true strictly when mock auth is enabled via environment variable.
 */
export const isMockAuthEnabled = (): boolean => {
  return import.meta.env.VITE_USE_MOCK_AUTH === 'true'
}

/**
 * Selects the active authentication provider.
 * 
 * Rules:
 * - When VITE_USE_MOCK_AUTH is 'true', uses mockAuthProvider.
 * - In all other cases (default/production), uses realAuthProvider.
 * - NEVER silently falls back from realAuthProvider to mockAuthProvider on API failure.
 */
export const getAuthProvider = (): AuthProvider => {
  if (isMockAuthEnabled()) {
    return mockAuthProvider
  }
  return realAuthProvider
}

export { realAuthProvider, mockAuthProvider }
