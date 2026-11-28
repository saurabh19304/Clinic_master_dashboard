import { useQuery } from '@tanstack/react-query'
import { getDashboardAppointments } from '../services/appointments.service'
import type {
  DashboardAppointmentsData,
  DashboardAppointmentsParams,
} from '../types/appointments.types'

export const DASHBOARD_APPOINTMENTS_QUERY_KEY = [
  'dashboard',
  'appointments',
] as const

/**
 * React hook to fetch and cache current-day appointments via TanStack Query.
 * Query key: ['dashboard', 'appointments', params]
 * Stale time: 1 minute (operational queue telemetry)
 */
export const useDashboardAppointments = (params?: DashboardAppointmentsParams) => {
  return useQuery<DashboardAppointmentsData>({
    queryKey: [...DASHBOARD_APPOINTMENTS_QUERY_KEY, params],
    queryFn: () => getDashboardAppointments(params),
    staleTime: 1000 * 60,
  })
}
