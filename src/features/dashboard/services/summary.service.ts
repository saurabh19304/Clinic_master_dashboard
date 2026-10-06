import { apiClient, type ApiResponse } from '@/services/api/client'
import type { DashboardSummary } from '../types/summary.types'
import { isMockAuthEnabled } from '@/features/auth/providers'
import { getMockDashboardSummary } from './mockDashboardContext'

/**
 * Fetches the dashboard welcome and operational summary from the Master Dashboard BFF.
 * In development mock mode (VITE_USE_MOCK_AUTH=true), routes to getMockDashboardSummary().
 * In production mode, queries: GET /apiV1/master-dashboard/summary/
 */
export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  if (isMockAuthEnabled()) {
    return getMockDashboardSummary()
  }

  const response = await apiClient.get<ApiResponse<DashboardSummary>>(
    '/apiV1/master-dashboard/summary/',
  )
  return response.data.data
}
