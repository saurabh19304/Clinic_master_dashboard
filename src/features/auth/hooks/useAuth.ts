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
  const logout = useAuthStore((s) => s.logout)
  const restoreSession = useAuthStore((s) => s.restoreSession)
  const clearError = useAuthStore((s) => s.clearError)

  return {
    status,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading',
    isLoggingIn,
    tokens,
    accessToken: tokens?.access ?? null,
    error,
    login,
    logout,
    restoreSession,
    clearError,
  }
}
