import type { DashboardUser, CreateUserFormState, UsersFilterParams } from '../types/users.types'
import { mockUsersStore } from './mockUsersStore'

/**
 * Users Service Layer
 *
 * Requirements:
 * - Hides whether the implementation is mock or live BFF.
 * - Components consume this service abstraction exclusively.
 * - Normalizes API and validation errors for UI presentation.
 * - PENDING BACKEND CONTRACT — endpoint path, method, payload and
 *   response schema require backend confirmation.
 *   Currently backed by mock adapter (mockUsersStore).
 */
export const usersService = {
  /**
   * Fetches all facility-scoped users with optional search/filter parameters.
   */
  async getUsers(params?: UsersFilterParams): Promise<DashboardUser[]> {
    // Artificial latency to emulate asynchronous network dispatch
    await new Promise((resolve) => setTimeout(resolve, 80))
    return mockUsersStore.getUsers(params)
  },

  /**
   * Fetches a single user by ID.
   */
  async getUserById(id: string | number): Promise<DashboardUser> {
    await new Promise((resolve) => setTimeout(resolve, 50))
    const user = mockUsersStore.getUserById(id)
    if (!user) {
      throw new Error(`User with ID "${id}" was not found.`)
    }
    return user
  },

  /**
   * Creates a new user record.
   */
  async createUser(input: CreateUserFormState): Promise<DashboardUser> {
    await new Promise((resolve) => setTimeout(resolve, 120))

    if (!input.firstName || !input.firstName.trim()) {
      throw new Error('First name is required.')
    }
    if (!input.lastName || !input.lastName.trim()) {
      throw new Error('Last name is required.')
    }
    if (!input.email || !input.email.trim()) {
      throw new Error('Email is required.')
    }
    if (!input.username || !input.username.trim()) {
      throw new Error('Username is required.')
    }
    if (!input.contact || !input.contact.trim()) {
      throw new Error('Contact number is required.')
    }
    if (!input.assignedRoleId) {
      throw new Error('Role assignment is required.')
    }

    return mockUsersStore.createUser(input)
  },

  /**
   * Updates an existing user record.
   */
  async updateUser(
    id: string | number,
    input: Partial<CreateUserFormState> & { status?: 'active' | 'inactive' }
  ): Promise<DashboardUser> {
    await new Promise((resolve) => setTimeout(resolve, 100))
    return mockUsersStore.updateUser(id, input)
  },

  /**
   * Toggles active/inactive status of a user.
   */
  async toggleUserStatus(id: string | number): Promise<DashboardUser> {
    await new Promise((resolve) => setTimeout(resolve, 60))
    return mockUsersStore.toggleUserStatus(id)
  },

  /**
   * Deletes one or more users by ID.
   */
  async deleteUsers(ids: (string | number)[]): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 100))
    mockUsersStore.deleteUsers(ids)
  },
}
