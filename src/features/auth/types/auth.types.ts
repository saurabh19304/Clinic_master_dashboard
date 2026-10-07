/**
 * Authentication & Session types for Master Dashboard.
 * Aligned with Master Dashboard Backend BFF Specification (AUTH_FRONTEND_INTEGRATION.md).
 */

export interface LoginCredentials {
  contact: string
  password: string
}

export interface RawAuthTokens {
  access_token: string
  refresh_token: string | null
  token_type: 'Bearer'
  expires_in: number
  access?: string
  refresh?: string
}

export interface AuthTokens {
  access_token: string
  refresh_token: string | null
  token_type: 'Bearer'
  expires_in: number
  // Dual accessors for backwards compatibility with existing UI/state:
  access: string
  refresh: string
}

export interface RefreshTokenResponse {
  access_token: string
  refresh_token: string | null
  token_type: 'Bearer'
  expires_in: number
  access: string
}

export interface ResetToken {
  reset_token: string
  expires_in: number
}

export interface Me {
  id: string
  name: string
  email: string | null
  contact: string | null
  avatar_url: string | null
  is_complete_onboarding: boolean
  email_verified: boolean
  mobile_verified: boolean
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface OtpLoginCredentials {
  contact: string
  otp: string
}

export interface PasswordResetRequestPayload {
  contact: string
}

export interface PasswordResetVerifyPayload {
  contact: string
  otp: string
}

export interface PasswordResetConfirmPayload {
  reset_token: string
  new_password: string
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

export type ErrorCode =
  | 'validation_error'
  | 'otp_invalid'
  | 'reset_token_invalid'
  | 'invalid_credentials'
  | 'invalid_refresh_token'
  | 'not_authenticated'
  | 'authentication_failed'
  | 'account_disabled'
  | 'method_not_allowed'
  | 'throttled'
  | 'otp_rate_limited'
  | 'upstream_bad_response'
  | 'upstream_unavailable'
  | 'upstream_timeout'

export interface AuthProvider {
  login: (credentials: LoginCredentials) => Promise<AuthTokens>
  refreshToken: (refreshToken: string) => Promise<RefreshTokenResponse>
  requestLoginOtp: (contact: string) => Promise<SimpleAuthResponse>
  loginWithOtp: (credentials: OtpLoginCredentials) => Promise<AuthTokens>
  requestPasswordResetOtp: (contact: string) => Promise<SimpleAuthResponse>
  verifyPasswordResetOtp: (payload: PasswordResetVerifyPayload) => Promise<ResetToken>
  confirmPasswordReset: (payload: PasswordResetConfirmPayload) => Promise<SimpleAuthResponse>
  resetPassword: (payload: ResetPasswordPayload) => Promise<SimpleAuthResponse>
  logout: () => Promise<void>
  getCurrentUser: () => Promise<Me>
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
  verifyPasswordResetOtp: (payload: PasswordResetVerifyPayload) => Promise<ResetToken>
  confirmPasswordReset: (payload: PasswordResetConfirmPayload) => Promise<SimpleAuthResponse>
  resetPassword: (payload: ResetPasswordPayload) => Promise<SimpleAuthResponse>
  logout: () => Promise<void> | void
  restoreSession: () => void
  updateAccessToken: (newAccessToken: string) => void
  clearError: () => void
}
