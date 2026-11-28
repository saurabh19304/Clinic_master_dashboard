import { apiClient, type ApiResponse } from '../../../services/api/client'
import type { DashboardPermissions } from '../types/permissions.types'
import { isMockAuthEnabled } from '@/features/auth/providers'
import { getMockDashboardPermissions } from './mockDashboardContext'

/**
 * Fetches the authenticated user's dashboard permissions from the Master Dashboard BFF.
 * In development mock mode (VITE_USE_MOCK_AUTH=true), delegates to getMockDashboardPermissions().
 * Endpoint: GET /apiV1/master-dashboard/permissions/
 */
export const getDashboardPermissions = async (): Promise<DashboardPermissions> => {
  if (isMockAuthEnabled()) {
    return getMockDashboardPermissions()
  }

  const response = await apiClient.get<ApiResponse<DashboardPermissions>>(
    '/apiV1/master-dashboard/permissions/',
  )
  return response.data.data
}
