import type { RoleDefinition } from '@/features/roles/types/roles.types'

/**
 * Users Domain Contracts & Form Types
 *
 * Adheres strictly to DashboardUser from docs/master-dashboard-domain-model.md.
 *
 * PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema
 * require backend confirmation.
 */

export type UserGender = 'Male' | 'Female' | 'Other'

/**
 * Domain User Contract matching docs/master-dashboard-domain-model.md
 */
export interface DashboardUser {
  id: string | number
  name: string
  firstName?: string
  lastName?: string
  gender?: UserGender | string
  dateOfBirth?: string
  email: string
  contact: string
  username?: string
  department?: string // Organizational classification
  status: 'active' | 'inactive'

  // Relationships
  activeFacilityId?: string | number
  assignedRoleId?: string | number
  assignedRoleName?: string
  assignedRole?: RoleDefinition
  groupIds?: (string | number)[]
  groupNames?: string[]
  /**
   * Effective/derived capabilities resulting from the user's assigned role (and operational groups).
   * NOTE: Direct User → Permission ownership does NOT exist in the conceptual domain model.
   * This field represents the resolved capability set for UI display and effective access preview.
   */
  permissions?: string[]
  avatarUrl?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * Operational Group representation for user membership
 */
export interface UserGroupOption {
  id: string | number
  name: string
  description?: string
  memberCount?: number
}

/**
 * UI Form State for the 3-step Create User Wizard
 */
export interface CreateUserFormState {
  // Step 1: Specify User Details
  firstName: string
  lastName: string
  gender: string
  dateOfBirth: string
  contact: string
  email: string
  username: string
  password?: string
  confirmPassword?: string
  department: string

  // Step 2: Set Permissions & Groups
  assignedRoleId: string | number
  assignedRoleName?: string
  groupIds: (string | number)[]
  groupNames?: string[]
  /**
   * Effective permissions preview derived from assigned role (and operational groups).
   * Not a direct user-owned permission assignment.
   */
  permissions: string[]
}

/**
 * Query & filter parameters for the Users directory
 */
export interface UsersFilterParams {
  search?: string
  department?: string | 'All'
  role?: string | 'All'
  status?: 'active' | 'inactive' | 'All'
}
