/**
 * Authentication & Session types for Master Dashboard.
 */

export interface LoginCredentials {
  contact: string
  password: string
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface RefreshTokenResponse {
  access: string
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthProvider {
  login: (credentials: LoginCredentials) => Promise<AuthTokens>
  refreshToken: (refreshToken: string) => Promise<RefreshTokenResponse>
}

export interface AuthState {
  status: AuthStatus
  tokens: AuthTokens | null
  error: string | null
  isLoggingIn: boolean
  login: (credentials: LoginCredentials) => Promise<boolean>
  logout: () => void
  restoreSession: () => void
  updateAccessToken: (newAccessToken: string) => void
  clearError: () => void
}
