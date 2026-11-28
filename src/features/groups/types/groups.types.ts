import type { RoleDefinition } from '@/features/roles/types/roles.types'
import type { DashboardUser } from '@/features/users/types/users.types'

/**
 * Groups Domain Contracts & Form Types
 *
 * Adheres strictly to GroupDefinition from docs/master-dashboard-domain-model.md.
 *
 * PENDING BACKEND CONTRACT — endpoint path, method, payload and response schema
 * require backend confirmation.
 *
 * DOMAIN MODEL RULES:
 * - Group is an operational cohort (e.g., Doctor Group, Nursing Team, Reception Group).
 * - Group → Users (members belong to groups).
 * - Group → Roles → Permissions (members inherit the roles attached to the group).
 * - Group is NOT a permission bundle, NOT a replacement for a Role, and does NOT
 *   introduce direct User → Permission assignments.
 */

export interface GroupDefinition {
  id: string | number
  name: string
  description?: string
  userIds: (string | number)[]
  roleIds: (string | number)[]
  status: 'active' | 'inactive'
  membersCount: number
  rolesCount: number
  inheritedPermissionsCount: number

  // Resolved metadata for display
  memberUsers?: DashboardUser[]
  attachedRoles?: RoleDefinition[]
  inheritedPermissions?: string[]

  createdAt?: string
  updatedAt?: string
}

/**
 * UI Form State for 3-step Create/Edit Group Wizard
 */
export interface CreateGroupFormState {
  // Step 1: Group Name & Description
  name: string
  description?: string
  status?: 'active' | 'inactive'

  // Step 2: Add Users
  userIds: (string | number)[]

  // Step 3: Attach Roles
  roleIds: (string | number)[]
}

/**
 * Filter parameters for Groups directory
 */
export interface GroupsFilterParams {
  search?: string
  status?: 'active' | 'inactive' | 'All'
}
