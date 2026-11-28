/**
 * Confirmed appointment status values supported by the Master Dashboard BFF.
 * Endpoint: GET /apiV1/master-dashboard/appointments/
 * 
 * NOTE: Only these 5 statuses are confirmed by the backend contract.
 * Do NOT invent mappings for scheduled, arrived, in consultation, or cancelled
 * unless explicitly confirmed by a future contract.
 */
export type DashboardAppointmentStatus =
  | 'open'
  | 'in_review'
  | 'delayed'
  | 'completed'
  | 'upcoming'

/**
 * Confirmed patient information embedded in appointment item.
 */
export interface DashboardAppointmentPatient {
  name: string
}

/**
 * Confirmed doctor information embedded in appointment item.
 */
export interface DashboardAppointmentDoctor {
  name: string
}

/**
 * Confirmed appointment record matching the Master Dashboard BFF contract.
 */
export interface DashboardAppointmentItem {
  id: string | number
  appointment_number: string
  date: string
  time: string
  patient: DashboardAppointmentPatient
  doctor: DashboardAppointmentDoctor
  status: DashboardAppointmentStatus
  mode: string
  type: string
}

/**
 * Supported query parameters for GET /apiV1/master-dashboard/appointments/
 */
export interface DashboardAppointmentsParams {
  /** Optional practitioner filter */
  doctor?: string | number
  /** Status filter: supports single status string or multiple statuses */
  status?: DashboardAppointmentStatus | DashboardAppointmentStatus[] | string
  /** 1-indexed page number */
  page?: number
  /** Items per page (BFF respects maximum limit of 50) */
  limit?: number
}

/**
 * Standardized data payload returned by the appointments service.
 * Normalizes both direct array responses and paginated envelopes.
 */
export interface DashboardAppointmentsData {
  appointments: DashboardAppointmentItem[]
  total?: number
  page?: number
  limit?: number
  total_pages?: number
}
