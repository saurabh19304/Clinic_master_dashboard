import { create } from 'zustand'
import type {
  AuthState,
  AuthTokens,
  LoginCredentials,
  OtpLoginCredentials,
  PasswordResetConfirmPayload,
  PasswordResetVerifyPayload,
  ResetPasswordPayload,
  ResetToken,
  SimpleAuthResponse,
} from '../types/auth.types'
import {
  getStoredTokens,
  setStoredTokens,
  clearStoredTokens,
} from '../utils/auth.storage'
import {
  loginApi,
  refreshTokenApi,
  requestLoginOtpApi,
  loginWithOtpApi,
  requestPasswordResetOtpApi,
  verifyPasswordResetOtpApi,
  confirmPasswordResetApi,
  resetPasswordApi,
  logoutApi,
} from '../services/auth.service'
import { setTokenProvider, setRefreshHandlers } from '@/services/api/client'
import axios from 'axios'
import { clearFacilitySession } from '@/features/dashboard/utils/facilitySession'

// Synchronous initial token detection to avoid flicker on page reload
const initialTokens = getStoredTokens()

/**
 * Extracts human-readable errors aligned with the backend error code catalog (Section 5 of MD).
 */
export const extractAuthErrorMessage = (err: unknown, fallback: string): string => {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data
    if (data && typeof data === 'object') {
      const errObj = data.error
      if (errObj && typeof errObj === 'object') {
        const code = errObj.code
        // 1. Validation errors with field-level breakdowns
        if (code === 'validation_error' && errObj.errors && typeof errObj.errors === 'object') {
          const messages: string[] = []
          for (const key of Object.keys(errObj.errors)) {
            const val = errObj.errors[key]
            if (Array.isArray(val)) {
              messages.push(...val)
            } else if (typeof val === 'string') {
              messages.push(val)
            }
          }
          if (messages.length > 0) {
            return messages.join(' ')
          }
        }
        // 2. Canonical error codes
        if (code === 'invalid_credentials') return 'Invalid contact number or password.'
        if (code === 'account_disabled') return 'Account is disabled. Please contact your administrator.'
        if (code === 'otp_invalid') return 'Invalid or expired OTP. Please try again.'
        if (code === 'otp_rate_limited') return 'Too many OTP attempts for this number. Please try again after 10 minutes.'
        if (code === 'throttled') return 'Too many requests. Please wait a minute before trying again.'
        if (code === 'reset_token_invalid') return 'Reset token expired or already used. Please restart password reset.'
        if (code === 'invalid_refresh_token') return 'Your session has expired. Please sign in again.'
        if (code === 'upstream_unavailable') return 'Authentication service is temporarily unavailable. Please try again later.'
      }
      if ('message' in data && typeof data.message === 'string' && data.message) {
        return data.message
      }
    } else if (err.message) {
      return err.message
    }
  } else if (err instanceof Error) {
    return err.message
  }
  return fallback
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: initialTokens ? 'authenticated' : 'unauthenticated',
  tokens: initialTokens,
  error: null,
  isLoggingIn: false,

  login: async (credentials: LoginCredentials): Promise<boolean> => {
    set({ isLoggingIn: true, error: null })
    try {
      const tokens = await loginApi(credentials)
      setStoredTokens(tokens)
      set({
        tokens,
        status: 'authenticated',
        isLoggingIn: false,
        error: null,
      })
      return true
    } catch (err: unknown) {
      const errorMessage = extractAuthErrorMessage(err, 'Failed to sign in. Please verify your credentials.')
      set({
        error: errorMessage,
        isLoggingIn: false,
      })
      return false
    }
  },

  loginWithOtp: async (credentials: OtpLoginCredentials): Promise<boolean> => {
    set({ isLoggingIn: true, error: null })
    try {
      const tokens = await loginWithOtpApi(credentials)
      setStoredTokens(tokens)
      set({
        tokens,
        status: 'authenticated',
        isLoggingIn: false,
        error: null,
      })
      return true
    } catch (err: unknown) {
      const errorMessage = extractAuthErrorMessage(err, 'Failed to verify OTP. Please try again.')
      set({
        error: errorMessage,
        isLoggingIn: false,
      })
      return false
    }
  },

  requestLoginOtp: async (contact: string): Promise<SimpleAuthResponse> => {
    set({ error: null })
    try {
      return await requestLoginOtpApi(contact)
    } catch (err: unknown) {
      const errorMessage = extractAuthErrorMessage(err, 'Failed to send OTP. Please check your contact number.')
      set({ error: errorMessage })
      throw new Error(errorMessage, { cause: err })
    }
  },

  requestPasswordResetOtp: async (contact: string): Promise<SimpleAuthResponse> => {
    set({ error: null })
    try {
      return await requestPasswordResetOtpApi(contact)
    } catch (err: unknown) {
      const errorMessage = extractAuthErrorMessage(err, 'Failed to send password reset OTP.')
      set({ error: errorMessage })
      throw new Error(errorMessage, { cause: err })
    }
  },

  verifyPasswordResetOtp: async (payload: PasswordResetVerifyPayload): Promise<ResetToken> => {
    set({ error: null })
    try {
      return await verifyPasswordResetOtpApi(payload)
    } catch (err: unknown) {
      const errorMessage = extractAuthErrorMessage(err, 'Invalid or expired OTP.')
      set({ error: errorMessage })
      throw new Error(errorMessage, { cause: err })
    }
  },

  confirmPasswordReset: async (payload: PasswordResetConfirmPayload): Promise<SimpleAuthResponse> => {
    set({ error: null })
    try {
      return await confirmPasswordResetApi(payload)
    } catch (err: unknown) {
      const errorMessage = extractAuthErrorMessage(err, 'Failed to confirm new password.')
      set({ error: errorMessage })
      throw new Error(errorMessage, { cause: err })
    }
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<SimpleAuthResponse> => {
    set({ error: null })
    try {
      return await resetPasswordApi(payload)
    } catch (err: unknown) {
      const errorMessage = extractAuthErrorMessage(err, 'Failed to reset password.')
      set({ error: errorMessage })
      throw new Error(errorMessage, { cause: err })
    }
  },

  logout: async () => {
    try {
      await logoutApi()
    } catch (err) {
      console.warn('[auth.store] Logout network notification failed:', err)
    } finally {
      clearStoredTokens()
      clearFacilitySession()
      set({
        tokens: null,
        status: 'unauthenticated',
        error: null,
        isLoggingIn: false,
      })
    }
  },

  restoreSession: () => {
    const tokens = getStoredTokens()
    if (tokens) {
      set({ tokens, status: 'authenticated', error: null })
    } else {
      set({ tokens: null, status: 'unauthenticated', error: null })
    }
  },

  updateAccessToken: (newAccessToken: string) => {
    const currentTokens = get().tokens
    if (currentTokens) {
      const updatedTokens: AuthTokens = {
        ...currentTokens,
        access_token: newAccessToken,
        access: newAccessToken,
      }
      setStoredTokens(updatedTokens)
      set({ tokens: updatedTokens })
    }
  },

  clearError: () => {
    set({ error: null })
  },
}))

// Automatically bind the access token provider to the centralized Axios client
setTokenProvider(() => {
  const tokens = useAuthStore.getState().tokens
  return tokens?.access_token || tokens?.access || null
})

// Automatically bind the token refresh and failure handlers to apiClient
setRefreshHandlers(
  async () => {
    const tokens = useAuthStore.getState().tokens
    const refreshToken = tokens?.refresh_token || tokens?.refresh
    if (!refreshToken) return null
    try {
      const response = await refreshTokenApi(refreshToken)
      const newAccess = response.access_token || response.access
      if (newAccess) {
        useAuthStore.getState().updateAccessToken(newAccess)
        return newAccess
      }
      return null
    } catch (err) {
      console.warn('[auth.store] Refresh token request failed:', err)
      return null
    }
  },
  () => {
    void useAuthStore.getState().logout()
  }
)
