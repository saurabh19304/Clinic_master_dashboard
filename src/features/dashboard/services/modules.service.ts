import { apiClient, type ApiResponse } from '../../../services/api/client'
import type { DashboardModules } from '../types/modules.types'

/**
 * Fetches the available dashboard modules from the Master Dashboard BFF.
 * Endpoint: GET /apiV1/master-dashboard/modules/
 */
export const getDashboardModules = async (): Promise<DashboardModules> => {
  const response = await apiClient.get<ApiResponse<DashboardModules>>(
    '/apiV1/master-dashboard/modules/',
  )
  return response.data.data
}
