import type {
  AuthProvider,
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
 */
export const mockAuthProvider: AuthProvider = {
  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    await new Promise((resolve) => setTimeout(resolve, 150))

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
    const access = `mock-access-${matchedUser.contact}-${timestamp}`
    const refresh = `mock-refresh-${matchedUser.contact}-${timestamp}`

    return {
      access_token: access,
      refresh_token: refresh,
      token_type: 'Bearer',
      expires_in: 86400,
      access,
      refresh,
    }
  },

  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 100))

    if (!refreshToken || !refreshToken.startsWith('mock-refresh-')) {
      throw new Error('Invalid or expired development refresh token.')
    }

    const timestamp = Date.now()
    const newAccess = `mock-access-refreshed-${timestamp}`

    return {
      access_token: newAccess,
      refresh_token: null, // Core does not rotate refresh tokens
      token_type: 'Bearer',
      expires_in: 86400,
      access: newAccess,
    }
  },

  requestLoginOtp: async (contact: string): Promise<SimpleAuthResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 100))
    // Section 3.2: Anti-enumeration, always identical response
    return {
      success: true,
      message: `If ${contact} is registered, an OTP has been sent.`,
    }
  },

  loginWithOtp: async (credentials: OtpLoginCredentials): Promise<AuthTokens> => {
    await new Promise((resolve) => setTimeout(resolve, 150))

    const cleanContact = credentials.contact.trim()
    const matchedUser = DEV_USERS.find((user) => user.contact === cleanContact)

    if (!matchedUser) {
      throw new Error('No account found with this contact number.')
    }

    if (credentials.otp.trim() !== '123456') {
      throw new Error('Invalid OTP. Please enter 123456.')
    }

    const timestamp = Date.now()
    const access = `mock-access-${matchedUser.contact}-${timestamp}`
    const refresh = `mock-refresh-${matchedUser.contact}-${timestamp}`

    return {
      access_token: access,
      refresh_token: refresh,
      token_type: 'Bearer',
      expires_in: 86400,
      access,
      refresh,
    }
  },

  requestPasswordResetOtp: async (contact: string): Promise<SimpleAuthResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 100))
    return {
      success: true,
      message: `If ${contact} is registered, an OTP has been sent.`,
    }
  },

  verifyPasswordResetOtp: async (payload: PasswordResetVerifyPayload): Promise<ResetToken> => {
    await new Promise((resolve) => setTimeout(resolve, 100))

    if (payload.otp.trim() !== '123456') {
      throw new Error('Invalid or expired OTP. Please try again.')
    }

    return {
      reset_token: `mock-reset-token-${payload.contact}-${Date.now()}`,
      expires_in: 600,
    }
  },

  confirmPasswordReset: async (payload: PasswordResetConfirmPayload): Promise<SimpleAuthResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 150))

    if (!payload.reset_token.startsWith('mock-reset-token-')) {
      throw new Error('Reset token has expired or is invalid. Please restart password reset.')
    }

    const validation = validatePasswordComplexity(payload.new_password)
    if (!validation.valid) {
      throw new Error(validation.error || 'Password does not meet complexity requirements.')
    }

    const contactMatch = payload.reset_token.match(/mock-reset-token-([0-9]+)-/)
    if (contactMatch && contactMatch[1]) {
      const contact = contactMatch[1]
      const user = DEV_USERS.find((u) => u.contact === contact)
      if (user) {
        user.password = payload.new_password
      }
      try {
        sessionStorage.setItem(`welldone_mock_pwd_${contact}`, payload.new_password)
      } catch {
        // Ignore storage errors
      }
    }

    return {
      success: true,
      message: 'Password changed. Sign in with the new password.',
    }
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<SimpleAuthResponse> => {
    const verifyRes = await mockAuthProvider.verifyPasswordResetOtp({
      contact: payload.contact,
      otp: payload.otp,
    })
    return mockAuthProvider.confirmPasswordReset({
      reset_token: verifyRes.reset_token,
      new_password: payload.newPassword,
    })
  },

  logout: async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 50))
  },

  getCurrentUser: async (): Promise<Me> => {
    await new Promise((resolve) => setTimeout(resolve, 80))
    const user = DEV_USERS[0]
    return {
      id: 'mock-user-101',
      name: user.name,
      email: `${user.contact}@welldone.health`,
      contact: user.contact,
      avatar_url: null,
      is_complete_onboarding: true,
      email_verified: true,
      mobile_verified: true,
    }
  },
}
