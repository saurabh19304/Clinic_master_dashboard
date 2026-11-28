import { useQuery } from '@tanstack/react-query'
import { getDashboardModules } from '../services/modules.service'
import type { DashboardModules } from '../types/modules.types'

export const DASHBOARD_MODULES_QUERY_KEY = ['dashboard', 'modules'] as const

/**
 * React hook to fetch and cache dashboard modules via TanStack Query.
 */
export const useDashboardModules = () => {
  return useQuery<DashboardModules>({
    queryKey: DASHBOARD_MODULES_QUERY_KEY,
    queryFn: getDashboardModules,
  })
}
