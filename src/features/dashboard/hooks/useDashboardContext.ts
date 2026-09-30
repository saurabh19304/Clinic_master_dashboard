import { useQuery } from '@tanstack/react-query'
import { getDashboardContext } from '../services/dashboard.service'
import type { DashboardContext } from '../types/context.types'

export const DASHBOARD_CONTEXT_QUERY_KEY = ['dashboard', 'context'] as const

/**
 * React hook to fetch and cache authenticated dashboard context via TanStack Query.
 */
export const useDashboardContext = () => {
  return useQuery<DashboardContext>({
    queryKey: DASHBOARD_CONTEXT_QUERY_KEY,
    queryFn: getDashboardContext,
  })
}
