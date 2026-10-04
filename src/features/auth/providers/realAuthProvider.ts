import axios from 'axios'
import type {
  AuthProvider,
  AuthTokens,
  LoginCredentials,
  RefreshTokenResponse,
  SimpleAuthResponse,
} from '../types/auth.types'

/**
 * Dedicated auth HTTP instance decoupled from apiClient interceptors
 * to avoid circular 401 refresh loops when authenticating or refreshing.
 */
const authHttp = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

/**
 * Production authentication provider.
 * Interacts directly with the Core backend auth endpoints (/token/ and /apiV1/refresh/).
 * Explicitly rejects unconfirmed OTP and password reset endpoints until backend contract is signed off.
 */
export const realAuthProvider: AuthProvider = {
  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    const response = await authHttp.post<AuthTokens>('/token/', {
      contact: credentials.contact.trim(),
      password: credentials.password,
    })
    return response.data
  },

  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
    const response = await authHttp.post<RefreshTokenResponse>('/apiV1/refresh/', {
      refresh: refreshToken,
    })
    return response.data
  },

  requestLoginOtp: async (): Promise<SimpleAuthResponse> => {
    throw new Error(
      'Backend OTP login contract is pending confirmation. Set VITE_USE_MOCK_AUTH=true for local development.'
    )
  },

  loginWithOtp: async (): Promise<AuthTokens> => {
    throw new Error(
      'Backend OTP verification contract is pending confirmation. Set VITE_USE_MOCK_AUTH=true for local development.'
    )
  },

  requestPasswordResetOtp: async (): Promise<SimpleAuthResponse> => {
    throw new Error(
      'Backend password reset contract is pending confirmation. Set VITE_USE_MOCK_AUTH=true for local development.'
    )
  },

  resetPassword: async (): Promise<SimpleAuthResponse> => {
    throw new Error(
      'Backend password reset contract is pending confirmation. Set VITE_USE_MOCK_AUTH=true for local development.'
    )
  },
}
