/**
 * Facility context for the dashboard summary.
 */
export interface DashboardSummaryFacility {
  id: string | number
  establishment_name: string
  branch_name: string
}

/**
 * Authenticated user identity for the dashboard summary.
 */
export interface DashboardSummaryUser {
  name: string
}

/**
 * Clinician details associated with the summary, if the user has a doctor profile.
 */
export interface DashboardSummaryDoctor {
  id: string | number
  display_name: string
  specialty?: string | null
}

/**
 * Facility-level team role details for the summary view.
 */
export interface DashboardSummaryRole {
  id: string | number
  key: string
  label: string
}

/**
 * Operational consultation metrics for the active branch on the current day.
 */
export interface DashboardSummaryCounts {
  total: number
  completed: number
  open: number
  in_review: number
  delayed: number
  first_visit_completed: number
  returning_completed: number
}

/**
 * Top-level payload returned by GET /apiV1/master-dashboard/summary/
 * wrapped inside the standard BFF ApiResponse envelope.
 */
export interface DashboardSummary {
  facility: DashboardSummaryFacility
  user: DashboardSummaryUser
  doctor: DashboardSummaryDoctor | null
  role: DashboardSummaryRole
  counts: DashboardSummaryCounts
  completed_percentage: number
  generated_at: string
}
