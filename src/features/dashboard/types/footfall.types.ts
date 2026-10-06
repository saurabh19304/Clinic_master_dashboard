/**
 * Supported time aggregation intervals for OPD footfall.
 * Endpoint: GET /apiV1/master-dashboard/opd-footfall/
 */
export type FootfallInterval = 'day' | 'hour'

/**
 * Supported query parameters for GET /apiV1/master-dashboard/opd-footfall/
 */
export interface DashboardFootfallParams {
  /** Start date filter in YYYY-MM-DD format */
  start_date?: string
  /** End date filter in YYYY-MM-DD format */
  end_date?: string
  /** Granularity interval: 'day' for daily trend, 'hour' for hourly breakdown */
  interval?: FootfallInterval
  /** Optional practitioner filter */
  doctor?: string | number
}

/**
 * Confirmed time-series point returned by GET /apiV1/master-dashboard/opd-footfall/
 * 
 * BACKEND CONTRACT NOTES:
 * - Daily intervals return 'date' (YYYY-MM-DD).
 * - Hourly intervals may return 'datetime' or 'visit_datetime' depending on backend serializer.
 * - IMPORTANT: There is NO 'total' series field in the confirmed contract.
 *   Do NOT assume: completed + first_visit + returning = total.
 * - Zero-filling semantics: Backend handoff indicates hourly zero-filling may vary.
 *   The frontend data layer does NOT fabricate missing hourly buckets unless explicitly mandated.
 */
export interface DashboardFootfallSeriesItem {
  date?: string
  datetime?: string
  visit_datetime?: string
  completed: number
  first_visit: number
  returning: number
}

/**
 * Confirmed aggregate totals returned by GET /apiV1/master-dashboard/opd-footfall/
 * 
 * NOTE: Only these 5 aggregate metrics are confirmed by the backend contract.
 */
export interface DashboardFootfallTotals {
  completed: number
  first_visit: number
  returning: number
  open: number
  cancelled: number
}

/**
 * Top-level data structure returned by the footfall service.
 */
export interface DashboardFootfallData {
  series: DashboardFootfallSeriesItem[]
  totals: DashboardFootfallTotals
  start_date?: string
  end_date?: string
  interval?: FootfallInterval
}
