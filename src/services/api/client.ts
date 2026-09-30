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

let tokenProvider: TokenProvider | null = null

/**
 * Registers the token provider callback.
 * Invoked during app initialization or session bootstrap.
 */
export const setTokenProvider = (provider: TokenProvider | null): void => {
  tokenProvider = provider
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

// Response Interceptor: Preserve typed response and backend error envelope
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    return Promise.reject(error)
  },
)

export default apiClient
