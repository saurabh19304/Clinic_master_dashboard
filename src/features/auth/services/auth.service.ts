import axios from 'axios'
import type {
  AuthTokens,
  LoginCredentials,
  RefreshTokenResponse,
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
 * Authenticates user credentials via Core auth endpoint.
 * Endpoint: POST /token/
 */
export const loginApi = async (
  credentials: LoginCredentials
): Promise<AuthTokens> => {
  const response = await authHttp.post<AuthTokens>('/token/', {
    contact: credentials.contact.trim(),
    password: credentials.password,
  })
  return response.data
}

/**
 * Refreshes an expired access token using the stored refresh token.
 * Endpoint: POST /apiV1/refresh/
 */
export const refreshTokenApi = async (
  refreshToken: string
): Promise<RefreshTokenResponse> => {
  const response = await authHttp.post<RefreshTokenResponse>('/apiV1/refresh/', {
    refresh: refreshToken,
  })
  return response.data
}
