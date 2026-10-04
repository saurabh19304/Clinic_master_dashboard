import type {
  AuthTokens,
  LoginCredentials,
  RefreshTokenResponse,
} from '../types/auth.types'
import { getAuthProvider } from '../providers'

/**
 * Authenticates user credentials using the active AuthProvider.
 * Routes to MockAuthProvider when VITE_USE_MOCK_AUTH=true,
 * otherwise routes to RealAuthProvider (POST /token/).
 */
export const loginApi = async (
  credentials: LoginCredentials
): Promise<AuthTokens> => {
  return getAuthProvider().login(credentials)
}

/**
 * Refreshes an expired access token using the active AuthProvider.
 * Routes to MockAuthProvider when VITE_USE_MOCK_AUTH=true,
 * otherwise routes to RealAuthProvider (POST /apiV1/refresh/).
 */
export const refreshTokenApi = async (
  refreshToken: string
): Promise<RefreshTokenResponse> => {
  return getAuthProvider().refreshToken(refreshToken)
}
