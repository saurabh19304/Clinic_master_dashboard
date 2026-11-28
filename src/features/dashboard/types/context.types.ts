/**
 * Minimal, contract-aligned representations of Master Dashboard Context data.
 * Provided by GET /apiV1/master-dashboard/context/
 */

export interface DashboardUserInfo {
  id?: string | number
  name?: string
  email?: string
  username?: string
  contact?: string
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
  key?: string
  name?: string
  permissions?: string[]
  [key: string]: unknown
}

export interface DashboardBranch {
  id?: string | number
  name?: string
  code?: string
  type?: string
  location?: string
  status?: string
  [key: string]: unknown
}

/**
 * Top-level authenticated dashboard context payload from BFF.
 * Supports both frontend camelCase and backend snake_case properties.
 */
export interface DashboardContext {
  user?: DashboardUserInfo | null
  doctor?: DashboardDoctorInfo | null
  role?: DashboardRoleInfo | null
  currentBranch?: DashboardBranch | null
  availableBranches?: DashboardBranch[]
  current_branch?: DashboardBranch | null
  available_branches?: DashboardBranch[]
  currentFacility?: DashboardBranch | null
  availableFacilities?: DashboardBranch[]
  current_facility?: DashboardBranch | null
  available_facilities?: DashboardBranch[]
  [key: string]: unknown
}

/**
 * Normalizes DashboardContext to guarantee camelCase accessors
 * regardless of whether the source returned camelCase or snake_case,
 * or used branch/facility nomenclature.
 */
export const normalizeDashboardContext = (raw: DashboardContext): DashboardContext => {
  const currentBranch =
    raw.currentFacility ??
    raw.current_facility ??
    raw.currentBranch ??
    raw.current_branch ??
    null
  const availableBranches =
    raw.availableFacilities ??
    raw.available_facilities ??
    raw.availableBranches ??
    raw.available_branches ??
    []
  return {
    ...raw,
    currentBranch,
    availableBranches,
    current_branch: currentBranch,
    available_branches: availableBranches,
    currentFacility: currentBranch,
    availableFacilities: availableBranches,
    current_facility: currentBranch,
    available_facilities: availableBranches,
  }
}
