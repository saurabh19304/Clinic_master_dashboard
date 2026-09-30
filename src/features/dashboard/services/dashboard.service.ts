import { apiClient, type ApiResponse } from '../../../services/api/client'
import type { DashboardContext } from '../types/context.types'

/**
 * Fetches the authenticated dashboard context from the Master Dashboard BFF.
 * Endpoint: GET /apiV1/master-dashboard/context/
 */
export const getDashboardContext = async (): Promise<DashboardContext> => {
  const response = await apiClient.get<ApiResponse<DashboardContext>>(
    '/apiV1/master-dashboard/context/',
  )
  return response.data.data
}
