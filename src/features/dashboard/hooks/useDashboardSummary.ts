import { useQuery } from '@tanstack/react-query'
import { getDashboardSummary } from '../services/summary.service'
import type { DashboardSummary } from '../types/summary.types'

export const DASHBOARD_SUMMARY_QUERY_KEY = ['dashboard', 'summary'] as const

/**
 * React hook to fetch and cache dashboard summary data via TanStack Query.
 */
export const useDashboardSummary = () => {
  return useQuery<DashboardSummary>({
    queryKey: DASHBOARD_SUMMARY_QUERY_KEY,
    queryFn: getDashboardSummary,
  })
}
