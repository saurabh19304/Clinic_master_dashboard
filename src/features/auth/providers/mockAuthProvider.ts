import type {
  AuthProvider,
  AuthTokens,
  LoginCredentials,
  RefreshTokenResponse,
} from '../types/auth.types'
import { DEV_USERS } from '../config/devUsers'

/**
 * Development-only mock authentication provider.
 * Active ONLY when VITE_USE_MOCK_AUTH=true.
 * 
 * Provides synthetic opaque tokens and validates credentials against
 * local fictional test users without requiring any backend connection.
 */
export const mockAuthProvider: AuthProvider = {
  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    // Artificial latency to emulate network dispatch
    await new Promise((resolve) => setTimeout(resolve, 200))

    const cleanContact = credentials.contact.trim()
    const matchedUser = DEV_USERS.find(
      (user) => user.contact === cleanContact && user.password === credentials.password
    )

    if (!matchedUser) {
      throw new Error('Invalid contact number or password.')
    }

    const timestamp = Date.now()
    return {
      access: `mock-access-${matchedUser.contact}-${timestamp}`,
      refresh: `mock-refresh-${matchedUser.contact}-${timestamp}`,
    }
  },

  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 150))

    if (!refreshToken || !refreshToken.startsWith('mock-refresh-')) {
      throw new Error('Invalid or expired development refresh token.')
    }

    const timestamp = Date.now()
    return {
      access: `mock-access-refreshed-${timestamp}`,
    }
  },
}
