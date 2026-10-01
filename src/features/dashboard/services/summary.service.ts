import { apiClient, type ApiResponse } from '../../../services/api/client'
import type { DashboardSummary } from '../types/summary.types'

/**
 * Fetches the dashboard welcome and operational summary from the Master Dashboard BFF.
 * Endpoint: GET /apiV1/master-dashboard/summary/
 */
export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const response = await apiClient.get<ApiResponse<DashboardSummary>>(
    '/apiV1/master-dashboard/summary/',
  )
  return response.data.data
}
