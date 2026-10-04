import type {
  AuthTokens,
  LoginCredentials,
  OtpLoginCredentials,
  RefreshTokenResponse,
  ResetPasswordPayload,
  SimpleAuthResponse,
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

/**
 * Requests an OTP for mobile login.
 */
export const requestLoginOtpApi = async (
  contact: string
): Promise<SimpleAuthResponse> => {
  return getAuthProvider().requestLoginOtp(contact)
}

/**
 * Authenticates using a verified mobile OTP.
 */
export const loginWithOtpApi = async (
  credentials: OtpLoginCredentials
): Promise<AuthTokens> => {
  return getAuthProvider().loginWithOtp(credentials)
}

/**
 * Requests an OTP for self-service password reset.
 */
export const requestPasswordResetOtpApi = async (
  contact: string
): Promise<SimpleAuthResponse> => {
  return getAuthProvider().requestPasswordResetOtp(contact)
}

/**
 * Completes a password reset with OTP and new password.
 */
export const resetPasswordApi = async (
  payload: ResetPasswordPayload
): Promise<SimpleAuthResponse> => {
  return getAuthProvider().resetPassword(payload)
}
