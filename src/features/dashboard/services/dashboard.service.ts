import { apiClient, type ApiResponse } from '@/services/api/client'
import type { DashboardContext } from '../types/context.types'
import { normalizeDashboardContext } from '../types/context.types'
import { isMockAuthEnabled } from '@/features/auth/providers'
import { getMockDashboardContext } from './mockDashboardContext'

/**
 * Fetches the authenticated dashboard context.
 * In development mock mode (VITE_USE_MOCK_AUTH=true), routes to getMockDashboardContext().
 * In production mode, queries the Master Dashboard BFF endpoint: GET /apiV1/master-dashboard/context/.
 */
export const getDashboardContext = async (): Promise<DashboardContext> => {
  if (isMockAuthEnabled()) {
    return getMockDashboardContext()
  }

  const response = await apiClient.get<ApiResponse<DashboardContext>>(
    '/apiV1/master-dashboard/context/',
  )
  return normalizeDashboardContext(response.data.data)
}
