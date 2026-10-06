import { apiClient, type ApiResponse } from '@/services/api/client'
import type {
  DashboardFootfallData,
  DashboardFootfallParams,
  DashboardFootfallSeriesItem,
  DashboardFootfallTotals,
} from '../types/footfall.types'
import { isMockAuthEnabled } from '@/features/auth/providers'
import { getMockDashboardFootfall } from './mockDashboardContext'

/**
 * Raw potential envelope structure from the BFF for defensive parsing.
 */
interface RawFootfallEnvelope {
  series?: DashboardFootfallSeriesItem[]
  data?: DashboardFootfallSeriesItem[]
  totals?: DashboardFootfallTotals
  start_date?: string
  end_date?: string
  interval?: 'day' | 'hour'
}

const DEFAULT_TOTALS: DashboardFootfallTotals = {
  completed: 0,
  first_visit: 0,
  returning: 0,
  open: 0,
  cancelled: 0,
}

/**
 * Normalizes footfall data defensively to ensure predictable UI consumption.
 */
const normalizeFootfallResponse = (
  raw: unknown,
  params?: DashboardFootfallParams
): DashboardFootfallData => {
  if (!raw) {
    return {
      series: [],
      totals: DEFAULT_TOTALS,
      start_date: params?.start_date,
      end_date: params?.end_date,
      interval: params?.interval,
    }
  }

  // If the backend returns a direct array of series items
  if (Array.isArray(raw)) {
    return {
      series: raw,
      totals: DEFAULT_TOTALS,
      start_date: params?.start_date,
      end_date: params?.end_date,
      interval: params?.interval || 'day',
    }
  }

  // If the backend returns an envelope object
  if (typeof raw === 'object' && raw !== null) {
    const envelope = raw as RawFootfallEnvelope
    const series = envelope.series || envelope.data || []
    const totals = envelope.totals || DEFAULT_TOTALS

    return {
      series,
      totals,
      start_date: envelope.start_date || params?.start_date,
      end_date: envelope.end_date || params?.end_date,
      interval: envelope.interval || params?.interval || 'day',
    }
  }

  return {
    series: [],
    totals: DEFAULT_TOTALS,
    start_date: params?.start_date,
    end_date: params?.end_date,
    interval: params?.interval,
  }
}

/**
 * Fetches OPD patient footfall time-series and aggregate totals from the Master Dashboard BFF.
 * In development mock mode (VITE_USE_MOCK_AUTH=true), routes to getMockDashboardFootfall().
 * In production mode, queries: GET /apiV1/master-dashboard/opd-footfall/
 * 
 * Query parameters:
 * - start_date: YYYY-MM-DD
 * - end_date: YYYY-MM-DD
 * - interval: 'day' | 'hour'
 * - doctor: optional practitioner ID
 * 
 * ARCHITECTURAL NOTES:
 * - Does NOT fabricate synthetic 'total' series; series points include only completed, first_visit, and returning.
 * - Does NOT fabricate missing hourly buckets. Hourly zero-filling semantics depend on backend contract.
 */
export const getDashboardFootfall = async (
  params?: DashboardFootfallParams
): Promise<DashboardFootfallData> => {
  if (isMockAuthEnabled()) {
    return getMockDashboardFootfall(params)
  }

  const queryParams: Record<string, unknown> = {}

  if (params?.start_date) queryParams.start_date = params.start_date
  if (params?.end_date) queryParams.end_date = params.end_date
  if (params?.interval) queryParams.interval = params.interval
  if (params?.doctor !== undefined && params.doctor !== '') {
    queryParams.doctor = params.doctor
  }

  const response = await apiClient.get<ApiResponse<unknown>>(
    '/apiV1/master-dashboard/opd-footfall/',
    { params: queryParams }
  )

  return normalizeFootfallResponse(response.data.data, params)
}
