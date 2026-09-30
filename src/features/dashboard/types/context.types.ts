/**
 * Minimal, contract-aligned representations of Master Dashboard Context data.
 * Provided by GET /apiV1/master-dashboard/context/
 */

export interface DashboardUserInfo {
  id?: string | number
  name?: string
  email?: string
  username?: string
  [key: string]: unknown
}

export interface DashboardDoctorInfo {
  id?: string | number
  name?: string
  specialization?: string
  [key: string]: unknown
}

export interface DashboardRoleInfo {
  id?: string | number
  name?: string
  permissions?: string[]
  [key: string]: unknown
}

export interface DashboardBranch {
  id?: string | number
  name?: string
  code?: string
  [key: string]: unknown
}

/**
 * Top-level authenticated dashboard context payload from BFF.
 */
export interface DashboardContext {
  user?: DashboardUserInfo | null
  doctor?: DashboardDoctorInfo | null
  role?: DashboardRoleInfo | null
  currentBranch?: DashboardBranch | null
  availableBranches?: DashboardBranch[]
  [key: string]: unknown
}
