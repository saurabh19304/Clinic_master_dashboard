import { useAuthStore } from '../stores/auth.store'

/**
 * useAuth: Clean consumer hook for authentication state and operations.
 * Isolates components from direct store coupling while ensuring single source of truth.
 */
export const useAuth = () => {
  const status = useAuthStore((s) => s.status)
  const tokens = useAuthStore((s) => s.tokens)
  const error = useAuthStore((s) => s.error)
  const isLoggingIn = useAuthStore((s) => s.isLoggingIn)
  const login = useAuthStore((s) => s.login)
  const loginWithOtp = useAuthStore((s) => s.loginWithOtp)
  const requestLoginOtp = useAuthStore((s) => s.requestLoginOtp)
  const requestPasswordResetOtp = useAuthStore((s) => s.requestPasswordResetOtp)
  const verifyPasswordResetOtp = useAuthStore((s) => s.verifyPasswordResetOtp)
  const confirmPasswordReset = useAuthStore((s) => s.confirmPasswordReset)
  const resetPassword = useAuthStore((s) => s.resetPassword)
  const logout = useAuthStore((s) => s.logout)
  const restoreSession = useAuthStore((s) => s.restoreSession)
  const clearError = useAuthStore((s) => s.clearError)

  return {
    status,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading',
    isLoggingIn,
    tokens,
    accessToken: tokens?.access_token || tokens?.access || null,
    refreshToken: tokens?.refresh_token || tokens?.refresh || null,
    error,
    login,
    loginWithOtp,
    requestLoginOtp,
    requestPasswordResetOtp,
    verifyPasswordResetOtp,
    confirmPasswordReset,
    resetPassword,
    logout,
    restoreSession,
    clearError,
  }
}
