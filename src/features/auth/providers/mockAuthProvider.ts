import type {
  AuthProvider,
  AuthTokens,
  LoginCredentials,
  OtpLoginCredentials,
  RefreshTokenResponse,
  ResetPasswordPayload,
  SimpleAuthResponse,
} from '../types/auth.types'
import { DEV_USERS } from '../config/devUsers'

/**
 * Helper to get the effective mock user password, taking into account
 * any in-session password updates made via the mock password reset flow.
 */
const getEffectiveMockPassword = (contact: string, defaultPassword: string): string => {
  try {
    const overridden = sessionStorage.getItem(`welldone_mock_pwd_${contact}`)
    return overridden || defaultPassword
  } catch {
    return defaultPassword
  }
}

/**
 * Validates standard enterprise password complexity requirements:
 * - At least 8 characters
 * - At least one uppercase letter (A-Z)
 * - At least one lowercase letter (a-z)
 * - At least one digit (0-9)
 * - At least one special character
 * - No whitespace
 */
export const validatePasswordComplexity = (password: string): { valid: boolean; error?: string } => {
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long.' }
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one uppercase letter.' }
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one lowercase letter.' }
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one number.' }
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one special character.' }
  }
  if (/\s/.test(password)) {
    return { valid: false, error: 'Password must not contain spaces.' }
  }
  return { valid: true }
}

/**
 * Development-only mock authentication provider.
 * Active ONLY when VITE_USE_MOCK_AUTH=true.
 * 
 * Provides synthetic opaque tokens, OTP emulation (mock OTP 123456),
 * and credential resets against local fictional test users without requiring a backend.
 */
export const mockAuthProvider: AuthProvider = {
  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    // Artificial latency to emulate network dispatch
    await new Promise((resolve) => setTimeout(resolve, 200))

    const cleanContact = credentials.contact.trim()
    const matchedUser = DEV_USERS.find((user) => user.contact === cleanContact)

    if (!matchedUser) {
      throw new Error('Invalid contact number or password.')
    }

    const effectivePassword = getEffectiveMockPassword(matchedUser.contact, matchedUser.password)
    if (effectivePassword !== credentials.password) {
      throw new Error('Invalid contact number or password.')
    }

    const timestamp = Date.now()
    return {
      access: `mock-access-${matchedUser.contact}-${timestamp}`,
      refresh: `mock-refresh-${matchedUser.contact}-${timestamp}`,
    }
  },

  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 150))

    if (!refreshToken || !refreshToken.startsWith('mock-refresh-')) {
      throw new Error('Invalid or expired development refresh token.')
    }

    const timestamp = Date.now()
    return {
      access: `mock-access-refreshed-${timestamp}`,
    }
  },

  requestLoginOtp: async (contact: string): Promise<SimpleAuthResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 150))

    const cleanContact = contact.trim()
    const matchedUser = DEV_USERS.find((user) => user.contact === cleanContact)

    if (!matchedUser) {
      throw new Error('No account found with this contact number. Please contact your administrator.')
    }

    return {
      success: true,
      message: 'OTP sent successfully to registered contact number.',
    }
  },

  loginWithOtp: async (credentials: OtpLoginCredentials): Promise<AuthTokens> => {
    await new Promise((resolve) => setTimeout(resolve, 200))

    const cleanContact = credentials.contact.trim()
    const matchedUser = DEV_USERS.find((user) => user.contact === cleanContact)

    if (!matchedUser) {
      throw new Error('No account found with this contact number.')
    }

    if (credentials.otp.trim() !== '123456') {
      throw new Error('Invalid OTP. Please enter 123456.')
    }

    const timestamp = Date.now()
    return {
      access: `mock-access-${matchedUser.contact}-${timestamp}`,
      refresh: `mock-refresh-${matchedUser.contact}-${timestamp}`,
    }
  },

  requestPasswordResetOtp: async (contact: string): Promise<SimpleAuthResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 150))

    const cleanContact = contact.trim()
    const matchedUser = DEV_USERS.find((user) => user.contact === cleanContact)

    if (!matchedUser) {
      throw new Error('No account found with this contact number.')
    }

    return {
      success: true,
      message: 'Password reset OTP sent successfully.',
    }
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<SimpleAuthResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 200))

    const cleanContact = payload.contact.trim()
    const matchedUser = DEV_USERS.find((user) => user.contact === cleanContact)

    if (!matchedUser) {
      throw new Error('No account found with this contact number.')
    }

    if (payload.otp.trim() !== '123456') {
      throw new Error('Invalid OTP. Please enter 123456.')
    }

    const validation = validatePasswordComplexity(payload.newPassword)
    if (!validation.valid) {
      throw new Error(validation.error || 'Password does not meet complexity requirements.')
    }

    // Mutate in-memory dev user password
    matchedUser.password = payload.newPassword

    // Persist in session storage to survive browser reloads
    try {
      sessionStorage.setItem(`welldone_mock_pwd_${cleanContact}`, payload.newPassword)
    } catch {
      // Ignore sessionStorage errors
    }

    return {
      success: true,
      message: 'Password reset successfully. You can now sign in with your new password.',
    }
  },
}
