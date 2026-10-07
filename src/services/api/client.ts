import axios, {
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios'

/**
 * Confirmed Master Dashboard BFF API Success Envelope
 */
export interface ApiResponse<T = unknown> {
  status: 'success'
  data: T
  message: string
  error: null
}

/**
 * Confirmed Master Dashboard BFF API Error Detail
 */
export interface ApiErrorDetail {
  code: string
  errors: unknown
}

/**
 * Confirmed Master Dashboard BFF API Error Envelope
 */
export interface ApiErrorResponse {
  status: 'error'
  data: null
  message: string
  error: ApiErrorDetail | null
}

/**
 * Pluggable token provider signature.
 * Enables the future authentication/session layer to provide the Core access token
 * cleanly without coupling this HTTP transport layer to specific storage or store mechanisms.
 */
export type TokenProvider = () => string | null | Promise<string | null>
export type RefreshTokenHandler = () => Promise<string | null>
export type AuthFailureHandler = () => void

let tokenProvider: TokenProvider | null = null
let refreshTokenHandler: RefreshTokenHandler | null = null
let authFailureHandler: AuthFailureHandler | null = null

/**
 * Registers the token provider callback.
 * Invoked during app initialization or session bootstrap.
 */
export const setTokenProvider = (provider: TokenProvider | null): void => {
  tokenProvider = provider
}

/**
 * Registers the refresh token and auth failure handlers.
 */
export const setRefreshHandlers = (
  onRefresh: RefreshTokenHandler | null,
  onFailure: AuthFailureHandler | null,
): void => {
  refreshTokenHandler = onRefresh
  authFailureHandler = onFailure
}

/**
 * Centralized Axios instance configured for Master Dashboard BFF communication.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Request Interceptor: Attach Core Bearer token if supplied by the registered token provider
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (tokenProvider) {
      const token = await tokenProvider()
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error: unknown) => Promise.reject(error),
)

let isRefreshing = false
let failedQueue: Array<{
  resolve: (value: unknown) => void
  reject: (reason?: unknown) => void
  config: InternalAxiosRequestConfig
}> = []

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else if (token) {
      prom.config.headers.Authorization = `Bearer ${token}`
      prom.resolve(apiClient(prom.config))
    }
  })
  failedQueue = []
}

// Response Interceptor: Handle 401 refresh cycle and preserve typed errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined

    // Check if error is 401 and request has not already been retried
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      // Avoid loops if the failing request is itself an authentication/refresh endpoint
      if (
        originalRequest.url?.includes('/token/') ||
        originalRequest.url?.includes('/refresh/') ||
        originalRequest.url?.includes('/auth/')
      ) {
        return Promise.reject(error)
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject, config: originalRequest })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        if (!refreshTokenHandler) {
          authFailureHandler?.()
          return Promise.reject(error)
        }

        const newAccessToken = await refreshTokenHandler()
        if (newAccessToken) {
          processQueue(null, newAccessToken)
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
          return apiClient(originalRequest)
        } else {
          processQueue(new Error('Token refresh returned null'), null)
          authFailureHandler?.()
          return Promise.reject(error)
        }
      } catch (refreshErr) {
        processQueue(refreshErr, null)
        authFailureHandler?.()
        return Promise.reject(refreshErr)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)

export default apiClient

