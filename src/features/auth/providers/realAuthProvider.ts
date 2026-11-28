import axios from 'axios'
import type {
  AuthProvider,
  AuthTokens,
  LoginCredentials,
  OtpLoginCredentials,
  PasswordResetConfirmPayload,
  PasswordResetVerifyPayload,
  RawAuthTokens,
  RefreshTokenResponse,
  ResetPasswordPayload,
  ResetToken,
  SimpleAuthResponse,
  Me,
} from '../types/auth.types'
import type { ApiResponse } from '@/services/api/client'
import { getStoredTokens } from '../utils/auth.storage'

/**
 * Dedicated auth HTTP client configured for the Master Dashboard BFF.
 * Path: {BASE_URL}/apiV1/master-dashboard/auth/
 * Decoupled from apiClient interceptors to avoid circular 401 refresh loops.
 */
const authHttp = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

const AUTH_BASE_PATH = '/apiV1/master-dashboard/auth'

/**
 * Normalizes backend tokens to ensure both camelCase/snake_case and legacy accessors work.
 */
const normalizeTokens = (
  raw: {
    access_token?: string
    refresh_token?: string | null
    access?: string
    refresh?: string
    token_type?: 'Bearer'
    expires_in?: number
  },
  fallbackRefresh?: string | null
): AuthTokens => {
  const access = raw.access_token || raw.access || ''
  const refresh = raw.refresh_token || raw.refresh || fallbackRefresh || ''
  return {
    access_token: access,
    refresh_token: refresh || null,
    token_type: 'Bearer',
    expires_in: raw.expires_in ?? 86400,
    access,
    refresh,
  }
}

/**
 * Production authentication provider connecting to the Master Dashboard Backend BFF.
 * Specifications aligned with docs/AUTH_FRONTEND_INTEGRATION.md.
 */
export const realAuthProvider: AuthProvider = {
  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    const response = await authHttp.post<ApiResponse<RawAuthTokens>>(
      `${AUTH_BASE_PATH}/login/`,
      {
        contact: credentials.contact.trim(),
        password: credentials.password,
      }
    )
    return normalizeTokens(response.data.data)
  },

  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
    const response = await authHttp.post<ApiResponse<RawAuthTokens>>(
      `${AUTH_BASE_PATH}/refresh/`,
      {
        refresh_token: refreshToken,
      }
    )
    // Note: backend returns refresh_token: null on refresh. Preserve current refreshToken.
    const normalized = normalizeTokens(response.data.data, refreshToken)
    return {
      access_token: normalized.access_token,
      refresh_token: normalized.refresh_token,
      token_type: normalized.token_type,
      expires_in: normalized.expires_in,
      access: normalized.access,
    }
  },

  requestLoginOtp: async (contact: string): Promise<SimpleAuthResponse> => {
    const response = await authHttp.post<ApiResponse<null>>(
      `${AUTH_BASE_PATH}/otp/request/`,
      {
        contact: contact.trim(),
        purpose: 'LOGIN',
      }
    )
    return {
      success: true,
      message: response.data.message || 'If this number is registered, an OTP has been sent.',
    }
  },

  loginWithOtp: async (credentials: OtpLoginCredentials): Promise<AuthTokens> => {
    const response = await authHttp.post<ApiResponse<RawAuthTokens>>(
      `${AUTH_BASE_PATH}/otp/verify/`,
      {
        contact: credentials.contact.trim(),
        otp: credentials.otp.trim(),
      }
    )
    return normalizeTokens(response.data.data)
  },

  requestPasswordResetOtp: async (contact: string): Promise<SimpleAuthResponse> => {
    const response = await authHttp.post<ApiResponse<null>>(
      `${AUTH_BASE_PATH}/password-reset/request/`,
      {
        contact: contact.trim(),
      }
    )
    return {
      success: true,
      message: response.data.message || 'If this number is registered, an OTP has been sent.',
    }
  },

  verifyPasswordResetOtp: async (payload: PasswordResetVerifyPayload): Promise<ResetToken> => {
    const response = await authHttp.post<ApiResponse<ResetToken>>(
      `${AUTH_BASE_PATH}/password-reset/verify/`,
      {
        contact: payload.contact.trim(),
        otp: payload.otp.trim(),
      }
    )
    return response.data.data
  },

  confirmPasswordReset: async (payload: PasswordResetConfirmPayload): Promise<SimpleAuthResponse> => {
    const response = await authHttp.post<ApiResponse<null>>(
      `${AUTH_BASE_PATH}/password-reset/confirm/`,
      {
        reset_token: payload.reset_token.trim(),
        new_password: payload.new_password,
      }
    )
    return {
      success: true,
      message: response.data.message || 'Password changed. Sign in with the new password.',
    }
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<SimpleAuthResponse> => {
    // 2-step orchestration for backward compatibility
    const verifyRes = await realAuthProvider.verifyPasswordResetOtp({
      contact: payload.contact,
      otp: payload.otp,
    })
    return realAuthProvider.confirmPasswordReset({
      reset_token: verifyRes.reset_token,
      new_password: payload.newPassword,
    })
  },

  logout: async (): Promise<void> => {
    const token = getStoredTokens()?.access_token || getStoredTokens()?.access
    if (!token) return
    try {
      await authHttp.post<ApiResponse<null>>(
        `${AUTH_BASE_PATH}/logout/`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )
    } catch (err) {
      console.warn('[RealAuthProvider] Server logout failed or token already revoked:', err)
    }
  },

  getCurrentUser: async (): Promise<Me> => {
    const token = getStoredTokens()?.access_token || getStoredTokens()?.access
    const response = await authHttp.get<ApiResponse<Me>>(
      `${AUTH_BASE_PATH}/me/`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
    return response.data.data
  },
}
