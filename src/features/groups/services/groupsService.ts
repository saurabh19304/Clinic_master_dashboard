import type { GroupDefinition, CreateGroupFormState, GroupsFilterParams } from '../types/groups.types'
import { mockGroupsStore } from './mockGroupsStore'

/**
 * Groups Service Layer
 *
 * Requirements:
 * - Hides whether the implementation is mock or live BFF.
 * - Components consume this service abstraction exclusively.
 * - Normalizes API and validation errors for UI presentation.
 * - PENDING BACKEND CONTRACT — endpoint path, method, payload and
 *   response schema require backend confirmation.
 *   Currently backed by mock adapter (mockGroupsStore).
 */
export const groupsService = {
  /**
   * Fetches all facility-scoped groups with optional search/filter parameters.
   */
  async getGroups(params?: GroupsFilterParams): Promise<GroupDefinition[]> {
    // Artificial latency to emulate asynchronous network dispatch
    await new Promise((resolve) => setTimeout(resolve, 80))
    return mockGroupsStore.getGroups(params)
  },

  /**
   * Fetches a single group by ID.
   */
  async getGroupById(id: string | number): Promise<GroupDefinition> {
    await new Promise((resolve) => setTimeout(resolve, 50))
    const group = mockGroupsStore.getGroupById(id)
    if (!group) {
      throw new Error(`Group with ID "${id}" was not found.`)
    }
    return group
  },

  /**
   * Creates a new operational group.
   */
  async createGroup(input: CreateGroupFormState): Promise<GroupDefinition> {
    await new Promise((resolve) => setTimeout(resolve, 120))

    if (!input.name || !input.name.trim()) {
      throw new Error('Group name is required.')
    }

    return mockGroupsStore.createGroup(input)
  },

  /**
   * Updates an existing operational group.
   */
  async updateGroup(
    id: string | number,
    input: Partial<CreateGroupFormState> & { status?: 'active' | 'inactive' }
  ): Promise<GroupDefinition> {
    await new Promise((resolve) => setTimeout(resolve, 100))
    return mockGroupsStore.updateGroup(id, input)
  },

  /**
   * Toggles active/inactive status of a group.
   */
  async toggleGroupStatus(id: string | number): Promise<GroupDefinition> {
    await new Promise((resolve) => setTimeout(resolve, 60))
    return mockGroupsStore.toggleGroupStatus(id)
  },

  /**
   * Deletes one or more groups by ID.
   */
  async deleteGroups(ids: (string | number)[]): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 100))
    mockGroupsStore.deleteGroups(ids)
  },
}
