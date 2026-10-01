import { apiClient, type ApiResponse } from '../../../services/api/client'
import type { DashboardPermissions } from '../types/permissions.types'

/**
 * Fetches the authenticated user's dashboard permissions from the Master Dashboard BFF.
 * Endpoint: GET /apiV1/master-dashboard/permissions/
 */
export const getDashboardPermissions = async (): Promise<DashboardPermissions> => {
  const response = await apiClient.get<ApiResponse<DashboardPermissions>>(
    '/apiV1/master-dashboard/permissions/',
  )
  return response.data.data
}
