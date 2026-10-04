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

export interface OtpLoginCredentials {
  contact: string
  otp: string
}

export interface ResetPasswordPayload {
  contact: string
  otp: string
  newPassword: string
}

export interface SimpleAuthResponse {
  success: boolean
  message: string
}

export interface AuthProvider {
  login: (credentials: LoginCredentials) => Promise<AuthTokens>
  refreshToken: (refreshToken: string) => Promise<RefreshTokenResponse>
  requestLoginOtp: (contact: string) => Promise<SimpleAuthResponse>
  loginWithOtp: (credentials: OtpLoginCredentials) => Promise<AuthTokens>
  requestPasswordResetOtp: (contact: string) => Promise<SimpleAuthResponse>
  resetPassword: (payload: ResetPasswordPayload) => Promise<SimpleAuthResponse>
}

export interface AuthState {
  status: AuthStatus
  tokens: AuthTokens | null
  error: string | null
  isLoggingIn: boolean
  login: (credentials: LoginCredentials) => Promise<boolean>
  loginWithOtp: (credentials: OtpLoginCredentials) => Promise<boolean>
  requestLoginOtp: (contact: string) => Promise<SimpleAuthResponse>
  requestPasswordResetOtp: (contact: string) => Promise<SimpleAuthResponse>
  resetPassword: (payload: ResetPasswordPayload) => Promise<SimpleAuthResponse>
  logout: () => void
  restoreSession: () => void
  updateAccessToken: (newAccessToken: string) => void
  clearError: () => void
}
