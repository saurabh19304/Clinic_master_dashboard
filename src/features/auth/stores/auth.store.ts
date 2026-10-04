import { create } from 'zustand'
import type { AuthState, LoginCredentials } from '../types/auth.types'
import {
  getStoredTokens,
  setStoredTokens,
  clearStoredTokens,
} from '../utils/auth.storage'
import { loginApi, refreshTokenApi } from '../services/auth.service'
import { setTokenProvider, setRefreshHandlers } from '@/services/api/client'
import axios from 'axios'

// Synchronous initial token detection to avoid flicker on page reload
const initialTokens = getStoredTokens()

import { clearFacilitySession } from '@/features/dashboard/utils/facilitySession'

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
      let errorMessage = 'Failed to sign in. Please verify your credentials.'
      if (axios.isAxiosError(err)) {
        const data = err.response?.data
        if (data && typeof data === 'object') {
          if ('detail' in data && typeof data.detail === 'string') {
            errorMessage = data.detail
          } else if ('message' in data && typeof data.message === 'string') {
            errorMessage = data.message
          } else if ('error' in data && typeof data.error === 'string') {
            errorMessage = data.error
          }
        } else if (err.message) {
          errorMessage = err.message
        }
      } else if (err instanceof Error) {
        errorMessage = err.message
      }
      set({
        error: errorMessage,
        isLoggingIn: false,
      })
      return false
    }
  },

  logout: () => {
    clearStoredTokens()
    clearFacilitySession()
    set({
      tokens: null,
      status: 'unauthenticated',
      error: null,
      isLoggingIn: false,
    })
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
      const updatedTokens = {
        ...currentTokens,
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
  return useAuthStore.getState().tokens?.access ?? null
})

// Automatically bind the token refresh and failure handlers to apiClient
setRefreshHandlers(
  async () => {
    const refreshToken = useAuthStore.getState().tokens?.refresh
    if (!refreshToken) return null
    try {
      const response = await refreshTokenApi(refreshToken)
      if (response && response.access) {
        useAuthStore.getState().updateAccessToken(response.access)
        return response.access
      }
      return null
    } catch (err) {
      console.warn('[auth.store] Refresh token request failed:', err)
      return null
    }
  },
  () => {
    useAuthStore.getState().logout()
  }
)
