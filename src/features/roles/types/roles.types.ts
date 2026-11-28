/**
 * Roles Domain Contracts & Form Types
 *
 * Adheres strictly to RoleDefinition from the approved Phase 0 domain model.
 */

export type RoleStaffType = 'Clinical' | 'Administrative' | 'Custom'

/**
 * Domain Role Contract matching docs/master-dashboard-domain-model.md
 */
export interface RoleDefinition {
  id: string | number
  key: string
  name: string
  type: RoleStaffType
  description?: string
  usersCount?: number
  isPredefined?: boolean
  permissions: string[]
  status?: 'active' | 'inactive'
  createdAt?: string
  updatedAt?: string
}

/**
 * UI-only Form State for the 3-step Create/Edit Role Wizard
 */
export interface CreateRoleFormState {
  name: string
  type: RoleStaffType
  description?: string
  permissions: string[]
}

/**
 * Query & filter parameters for the Roles directory
 */
export interface RolesFilterParams {
  search?: string
  type?: RoleStaffType | 'All'
  status?: 'active' | 'inactive' | 'All'
}
