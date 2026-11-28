import { apiClient, type ApiResponse } from '@/services/api/client'
import type { DashboardModules } from '../types/modules.types'
import { isMockAuthEnabled } from '@/features/auth/providers'
import { getMockDashboardModules } from './mockDashboardContext'

/**
 * Fetches the available dashboard modules from the Master Dashboard BFF.
 * In development mock mode (VITE_USE_MOCK_AUTH=true), routes to getMockDashboardModules().
 * In production mode, queries: GET /apiV1/master-dashboard/modules/
 */
export const getDashboardModules = async (): Promise<DashboardModules> => {
  if (isMockAuthEnabled()) {
    return getMockDashboardModules()
  }

  const response = await apiClient.get<ApiResponse<DashboardModules>>(
    '/apiV1/master-dashboard/modules/',
  )
  return response.data.data
}
