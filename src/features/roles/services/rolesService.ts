import type { RoleDefinition, CreateRoleFormState, RolesFilterParams } from '../types/roles.types'
import { mockRolesStore } from './mockRolesStore'

/**
 * Roles Service Layer
 *
 * Requirements:
 * - Hides whether the implementation is mock or live BFF.
 * - Components consume this service abstraction exclusively.
 * - Normalizes API and validation errors for UI presentation.
 * - PENDING BACKEND CONTRACT — endpoint path, method, payload and
 *   response schema require backend confirmation.
 *   Currently backed by mock adapter (mockRolesStore).
 */
export const rolesService = {
  /**
   * Fetches all facility-scoped roles with optional search/filter parameters.
   */
  async getRoles(params?: RolesFilterParams): Promise<RoleDefinition[]> {
    // Artificial latency to emulate asynchronous network dispatch
    await new Promise((resolve) => setTimeout(resolve, 80))
    return mockRolesStore.getRoles(params)
  },

  /**
   * Fetches a single role by its unique ID.
   */
  async getRoleById(id: string | number): Promise<RoleDefinition> {
    await new Promise((resolve) => setTimeout(resolve, 50))
    const role = mockRolesStore.getRoleById(id)
    if (!role) {
      throw new Error(`Role with ID "${id}" was not found.`)
    }
    return role
  },

  /**
   * Creates a new custom role template.
   */
  async createRole(input: CreateRoleFormState): Promise<RoleDefinition> {
    await new Promise((resolve) => setTimeout(resolve, 120))

    if (!input.name || !input.name.trim()) {
      throw new Error('Role name is required.')
    }

    if (!input.type) {
      throw new Error('Trusted entity type is required.')
    }

    return mockRolesStore.createRole(input)
  },

  /**
   * Updates an existing role definition.
   */
  async updateRole(
    id: string | number,
    input: Partial<CreateRoleFormState> & { status?: 'active' | 'inactive' }
  ): Promise<RoleDefinition> {
    await new Promise((resolve) => setTimeout(resolve, 100))
    return mockRolesStore.updateRole(id, input)
  },

  /**
   * Deletes one or more custom roles by ID.
   */
  async deleteRoles(ids: (string | number)[]): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 100))
    mockRolesStore.deleteRoles(ids)
  },
}
