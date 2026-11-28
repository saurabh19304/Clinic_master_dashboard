import { useQuery } from '@tanstack/react-query'
import { getDashboardFootfall } from '../services/footfall.service'
import type {
  DashboardFootfallData,
  DashboardFootfallParams,
} from '../types/footfall.types'

export const DASHBOARD_FOOTFALL_QUERY_KEY = [
  'dashboard',
  'footfall',
] as const

/**
 * React hook to fetch and cache OPD footfall time-series and aggregate totals via TanStack Query.
 * Query key: ['dashboard', 'footfall', params]
 * Stale time: 1 minute (operational analytics telemetry)
 */
export const useDashboardFootfall = (params?: DashboardFootfallParams) => {
  return useQuery<DashboardFootfallData>({
    queryKey: [...DASHBOARD_FOOTFALL_QUERY_KEY, params],
    queryFn: () => getDashboardFootfall(params),
    staleTime: 1000 * 60,
  })
}
