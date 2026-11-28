import type {
  AuthTokens,
  LoginCredentials,
  OtpLoginCredentials,
  PasswordResetConfirmPayload,
  PasswordResetVerifyPayload,
  RefreshTokenResponse,
  ResetPasswordPayload,
  ResetToken,
  SimpleAuthResponse,
  Me,
} from '../types/auth.types'
import { getAuthProvider } from '../providers'

/**
 * Authenticates user credentials using the active AuthProvider.
 */
export const loginApi = async (
  credentials: LoginCredentials
): Promise<AuthTokens> => {
  return getAuthProvider().login(credentials)
}

/**
 * Refreshes an expired access token using the active AuthProvider.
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
 * Requests an OTP for self-service password reset (Step 1).
 */
export const requestPasswordResetOtpApi = async (
  contact: string
): Promise<SimpleAuthResponse> => {
  return getAuthProvider().requestPasswordResetOtp(contact)
}

/**
 * Verifies the OTP for self-service password reset, returning an in-memory reset token (Step 2).
 */
export const verifyPasswordResetOtpApi = async (
  payload: PasswordResetVerifyPayload
): Promise<ResetToken> => {
  return getAuthProvider().verifyPasswordResetOtp(payload)
}

/**
 * Confirms the new password using the verified reset token (Step 3).
 */
export const confirmPasswordResetApi = async (
  payload: PasswordResetConfirmPayload
): Promise<SimpleAuthResponse> => {
  return getAuthProvider().confirmPasswordReset(payload)
}

/**
 * Completes a password reset with OTP and new password (legacy 2-step wrapper).
 */
export const resetPasswordApi = async (
  payload: ResetPasswordPayload
): Promise<SimpleAuthResponse> => {
  return getAuthProvider().resetPassword(payload)
}

/**
 * Revokes the current session token on the backend server.
 */
export const logoutApi = async (): Promise<void> => {
  return getAuthProvider().logout()
}

/**
 * Loads the current authenticated user's core identity profile.
 */
export const getCurrentUserApi = async (): Promise<Me> => {
  return getAuthProvider().getCurrentUser()
}
