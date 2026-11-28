import { apiClient, type ApiResponse } from '@/services/api/client'
import type {
  DashboardAppointmentsData,
  DashboardAppointmentsParams,
  DashboardAppointmentItem,
} from '../types/appointments.types'
import { isMockAuthEnabled } from '@/features/auth/providers'
import { getMockDashboardAppointments } from './mockDashboardContext'

/**
 * Raw potential envelope structures from the BFF for defensive parsing.
 */
interface RawAppointmentsEnvelope {
  appointments?: DashboardAppointmentItem[]
  results?: DashboardAppointmentItem[]
  data?: DashboardAppointmentItem[]
  total?: number
  count?: number
  page?: number
  limit?: number
  total_pages?: number
}

/**
 * Normalizes appointment data defensively to ensure predictable UI consumption.
 */
const normalizeAppointmentsResponse = (
  raw: unknown,
  params?: DashboardAppointmentsParams
): DashboardAppointmentsData => {
  if (!raw) {
    return { appointments: [], total: 0, page: params?.page || 1, limit: params?.limit || 10 }
  }

  // If the backend returns a direct array of appointments
  if (Array.isArray(raw)) {
    return {
      appointments: raw,
      total: raw.length,
      page: params?.page || 1,
      limit: Math.min(params?.limit || 10, 50),
      total_pages: Math.ceil(raw.length / Math.min(params?.limit || 10, 50)) || 1,
    }
  }

  // If the backend returns an envelope object
  if (typeof raw === 'object' && raw !== null) {
    const envelope = raw as RawAppointmentsEnvelope
    const items = envelope.appointments || envelope.results || envelope.data || []
    const total = envelope.total ?? envelope.count ?? items.length
    const page = envelope.page ?? params?.page ?? 1
    const limit = Math.min(envelope.limit ?? params?.limit ?? 10, 50)
    const totalPages = envelope.total_pages ?? Math.ceil(total / limit) ?? 1

    return {
      appointments: items,
      total,
      page,
      limit,
      total_pages: totalPages,
    }
  }

  return { appointments: [], total: 0 }
}

/**
 * Fetches current-day appointments from the Master Dashboard BFF.
 * In development mock mode (VITE_USE_MOCK_AUTH=true), routes to getMockDashboardAppointments().
 * In production mode, queries: GET /apiV1/master-dashboard/appointments/
 * 
 * Filter parameters:
 * - doctor: filter by practitioner
 * - status: single or multiple confirmed status values ('open', 'in_review', 'delayed', 'completed', 'upcoming')
 * - page & limit: pagination parameters (enforces maximum limit of 50)
 */
export const getDashboardAppointments = async (
  params?: DashboardAppointmentsParams
): Promise<DashboardAppointmentsData> => {
  if (isMockAuthEnabled()) {
    return getMockDashboardAppointments(params)
  }

  const queryParams: Record<string, unknown> = {}

  if (params?.doctor !== undefined && params.doctor !== '') {
    queryParams.doctor = params.doctor
  }

  if (params?.status) {
    queryParams.status = Array.isArray(params.status)
      ? params.status.join(',')
      : params.status
  }

  if (params?.page !== undefined) {
    queryParams.page = params.page
  }

  if (params?.limit !== undefined) {
    // Respect confirmed maximum limit of 50
    queryParams.limit = Math.min(params.limit, 50)
  }

  const response = await apiClient.get<ApiResponse<unknown>>(
    '/apiV1/master-dashboard/appointments/',
    { params: queryParams }
  )

  return normalizeAppointmentsResponse(response.data.data, params)
}
