import { useQuery } from '@tanstack/react-query'
import { getDashboardPermissions } from '../services/permissions.service'
import type { DashboardPermissions } from '../types/permissions.types'

export const DASHBOARD_PERMISSIONS_QUERY_KEY = [
  'dashboard',
  'permissions',
] as const

/**
 * React hook to fetch and cache authenticated dashboard permissions via TanStack Query.
 */
export const useDashboardPermissions = () => {
  return useQuery<DashboardPermissions>({
    queryKey: DASHBOARD_PERMISSIONS_QUERY_KEY,
    queryFn: getDashboardPermissions,
  })
}
