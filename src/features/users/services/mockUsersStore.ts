import type { DashboardUser, CreateUserFormState, UsersFilterParams, UserGroupOption } from '../types/users.types'
import { mockGroupsStore } from '@/features/groups/services/mockGroupsStore'

const STORAGE_KEY = 'welldone_mock_users_store'

/**
 * Standard Operational Groups available in Master Dashboard.
 * Matching docs/master-dashboard-domain-model.md
 */
export const AVAILABLE_USER_GROUPS: UserGroupOption[] = [
  {
    id: 'group-1',
    name: 'Reception Group',
    description: 'Front desk reception, visitor check-in, and patient triage coordination.',
    memberCount: 2,
  },
  {
    id: 'group-2',
    name: 'Doctor Group',
    description: 'Consultant physicians, attending specialists, and clinical fellows.',
    memberCount: 2,
  },
  {
    id: 'group-3',
    name: 'Nursing Team',
    description: 'Inpatient wards, ICU nursing, vitals tracking, and medication administration.',
    memberCount: 1,
  },
  {
    id: 'group-4',
    name: 'Accounts Group',
    description: 'Invoicing, receipts, payment collection, and revenue cycle operations.',
    memberCount: 2,
  },
  {
    id: 'group-5',
    name: 'Pharmacy Team',
    description: 'Drug dispensing, prescription verification, and inventory control.',
    memberCount: 1,
  },
]

export const AVAILABLE_DEPARTMENTS: string[] = [
  'Front Desk',
  'General Medicine',
  'Nursing',
  'Accounts',
  'Administration',
  'Emergency',
  'Pharmacy',
  'Laboratory',
]

/**
 * Initial Seed Users matching Master Dashboard Figma and Domain Specifications.
 *
 * NOTE ON PERMISSIONS:
 * In accordance with docs/master-dashboard-domain-model.md and docs/rbac-architecture.md:
 * - Direct User → Permission ownership does NOT exist in the conceptual model.
 * - The permissions array on a DashboardUser represents effective/derived capabilities
 *   originating from the user's primary assigned role (and operational groups).
 */
const DEFAULT_SEED_USERS: DashboardUser[] = [
  {
    id: 'user-1',
    name: 'Sarah Jenkins',
    firstName: 'Sarah',
    lastName: 'Jenkins',
    gender: 'Female',
    dateOfBirth: '1992-04-15',
    email: 'sarah.jenkins@welldonehealth.com',
    contact: '+91 98765 43210',
    username: 'sjenkins',
    department: 'Front Desk',
    status: 'active',
    assignedRoleId: 'role-1',
    assignedRoleName: 'Receptionist',
    groupIds: ['group-1'],
    groupNames: ['Reception Group'],
    permissions: [
      'ipd_admission.read',
      'billing.read',
      'billing.write',
      'allotted_beds.read',
      'bed_management.read',
    ],
    createdAt: '2026-02-10T09:00:00Z',
  },
  {
    id: 'user-2',
    name: 'Dr. Amit Sharma',
    firstName: 'Amit',
    lastName: 'Sharma',
    gender: 'Male',
    dateOfBirth: '1984-08-22',
    email: 'amit.sharma@welldonehealth.com',
    contact: '+91 98234 56789',
    username: 'asharma',
    department: 'General Medicine',
    status: 'active',
    assignedRoleId: 'role-2',
    assignedRoleName: 'Doctor',
    groupIds: ['group-2'],
    groupNames: ['Doctor Group'],
    permissions: [
      'treatment_plan.read',
      'treatment_plan.write',
      'doctor_ipd_desk.read',
      'doctor_ipd_desk.write',
      'ot_schedule.read',
    ],
    createdAt: '2026-02-12T10:30:00Z',
  },
  {
    id: 'user-3',
    name: 'Priya Patel',
    firstName: 'Priya',
    lastName: 'Patel',
    gender: 'Female',
    dateOfBirth: '1990-11-05',
    email: 'priya.patel@welldonehealth.com',
    contact: '+91 97123 45678',
    username: 'ppatel',
    department: 'Nursing',
    status: 'active',
    assignedRoleId: 'role-4',
    assignedRoleName: 'Nurse',
    groupIds: ['group-3'],
    groupNames: ['Nursing Team'],
    permissions: [
      'allotted_beds.read',
      'bed_management.read',
      'nursing_station.read',
      'nursing_station.write',
      'treatment_plan.read',
    ],
    createdAt: '2026-02-14T11:15:00Z',
  },
  {
    id: 'user-4',
    name: 'Vikram Malhotra',
    firstName: 'Vikram',
    lastName: 'Malhotra',
    gender: 'Male',
    dateOfBirth: '1988-06-30',
    email: 'vikram.malhotra@welldonehealth.com',
    contact: '+91 96543 21098',
    username: 'vmalhotra',
    department: 'Accounts',
    status: 'active',
    assignedRoleId: 'role-5',
    assignedRoleName: 'Billing Executive',
    groupIds: ['group-4'],
    groupNames: ['Accounts Group'],
    permissions: [
      'billing.read',
      'billing.write',
      'billing.edit',
      'reporting.read',
    ],
    createdAt: '2026-02-16T14:20:00Z',
  },
  {
    id: 'user-5',
    name: 'Rajesh Gupta',
    firstName: 'Rajesh',
    lastName: 'Gupta',
    gender: 'Male',
    dateOfBirth: '1981-01-19',
    email: 'rajesh.gupta@welldonehealth.com',
    contact: '+91 95432 10987',
    username: 'rgupta',
    department: 'Administration',
    status: 'active',
    assignedRoleId: 'role-3',
    assignedRoleName: 'Admin',
    groupIds: ['group-1', 'group-4'],
    groupNames: ['Reception Group', 'Accounts Group'],
    permissions: [
      'ipd_admission.read',
      'billing.read',
      'bed_management.read',
      'reporting.read',
    ],
    createdAt: '2026-02-18T16:45:00Z',
  },
  {
    id: 'user-6',
    name: 'Dr. Sunita Rao',
    firstName: 'Sunita',
    lastName: 'Rao',
    gender: 'Female',
    dateOfBirth: '1986-09-14',
    email: 'sunita.rao@welldonehealth.com',
    contact: '+91 94321 09876',
    username: 'srao',
    department: 'Emergency',
    status: 'inactive',
    assignedRoleId: 'role-2',
    assignedRoleName: 'Doctor',
    groupIds: ['group-2'],
    groupNames: ['Doctor Group'],
    permissions: [
      'treatment_plan.read',
      'doctor_ipd_desk.read',
      'ot_schedule.read',
    ],
    createdAt: '2026-02-20T08:10:00Z',
  },
  {
    id: 'user-7',
    name: 'Kevin Thomas',
    firstName: 'Kevin',
    lastName: 'Thomas',
    gender: 'Male',
    dateOfBirth: '1993-12-03',
    email: 'kevin.thomas@welldonehealth.com',
    contact: '+91 93210 98765',
    username: 'kthomas',
    department: 'Pharmacy',
    status: 'active',
    assignedRoleId: 'role-6',
    assignedRoleName: 'Pharmacist',
    groupIds: ['group-5'],
    groupNames: ['Pharmacy Team'],
    permissions: [
      'treatment_plan.read',
      'reporting.read',
    ],
    createdAt: '2026-02-22T13:00:00Z',
  },
]

class MockUsersStore {
  private users: DashboardUser[] = []

  constructor() {
    this.loadFromStorage()
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined') {
      this.users = [...DEFAULT_SEED_USERS]
      return
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.users = parsed
          return
        }
      }
    } catch {
      // Fallback to seed data on JSON parsing error
    }

    this.users = [...DEFAULT_SEED_USERS]
    this.saveToStorage()
  }

  private saveToStorage(): void {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.users))
    } catch {
      // Ignored in non-browser or storage-restricted contexts
    }
  }

  /**
   * Derives user.groupIds and user.groupNames centrally from the authoritative
   * mockGroupsStore (Group → userIds is the single source of truth).
   */
  private enrichUserWithGroups(user: DashboardUser): DashboardUser {
    const memberships = mockGroupsStore.getGroupMembershipsForUser(user.id)
    return {
      ...user,
      groupIds: memberships.map((g) => g.id),
      groupNames: memberships.map((g) => g.name),
    }
  }

  /**
   * Retrieves all users matching optional filter criteria.
   */
  getUsers(params?: UsersFilterParams): DashboardUser[] {
    let result = this.users.map((u) => this.enrichUserWithGroups(u))

    if (params?.search) {
      const q = params.search.toLowerCase().trim()
      result = result.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.username && u.username.toLowerCase().includes(q)) ||
          u.contact.toLowerCase().includes(q) ||
          (u.department && u.department.toLowerCase().includes(q)) ||
          (u.assignedRoleName && u.assignedRoleName.toLowerCase().includes(q))
      )
    }

    if (params?.department && params.department !== 'All') {
      result = result.filter((u) => u.department === params.department)
    }

    if (params?.role && params.role !== 'All') {
      result = result.filter(
        (u) => u.assignedRoleName === params.role || String(u.assignedRoleId) === params.role
      )
    }

    if (params?.status && params.status !== 'All') {
      result = result.filter((u) => u.status === params.status)
    }

    return result
  }

  /**
   * Retrieves a single user by ID.
   */
  getUserById(id: string | number): DashboardUser | undefined {
    const user = this.users.find((u) => String(u.id) === String(id))
    return user ? this.enrichUserWithGroups(user) : undefined
  }

  /**
   * Creates a new user record.
   */
  createUser(input: CreateUserFormState): DashboardUser {
    const newId = `user-${Date.now()}`
    const fullName = `${input.firstName.trim()} ${input.lastName.trim()}`.trim() || input.username

    // Synchronize membership directly into authoritative Group.userIds
    if (input.groupIds && input.groupIds.length > 0) {
      mockGroupsStore.syncUserMembership(newId, input.groupIds)
    }

    const memberships = mockGroupsStore.getGroupMembershipsForUser(newId)

    const newUser: DashboardUser = {
      id: newId,
      name: fullName,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      gender: input.gender,
      dateOfBirth: input.dateOfBirth,
      email: input.email.trim(),
      contact: input.contact.trim(),
      username: input.username.trim(),
      department: input.department,
      status: 'active',
      assignedRoleId: input.assignedRoleId,
      assignedRoleName: input.assignedRoleName || 'Custom Role',
      groupIds: memberships.map((g) => g.id),
      groupNames: memberships.map((g) => g.name),
      permissions: input.permissions,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    this.users.unshift(newUser)
    this.saveToStorage()
    return newUser
  }

  /**
   * Updates an existing user record.
   */
  updateUser(
    id: string | number,
    input: Partial<CreateUserFormState> & { status?: 'active' | 'inactive' }
  ): DashboardUser {
    const index = this.users.findIndex((u) => String(u.id) === String(id))
    if (index === -1) {
      throw new Error(`User with ID "${id}" was not found.`)
    }

    // Synchronize membership directly into authoritative Group.userIds if provided
    if (input.groupIds !== undefined) {
      mockGroupsStore.syncUserMembership(id, input.groupIds)
    }

    const memberships = mockGroupsStore.getGroupMembershipsForUser(id)
    const existing = this.users[index]

    const fullName =
      input.firstName || input.lastName
        ? `${(input.firstName ?? existing.firstName ?? '').trim()} ${(input.lastName ?? existing.lastName ?? '').trim()}`.trim()
        : existing.name

    const updatedUser: DashboardUser = {
      ...existing,
      ...input,
      name: fullName || existing.name,
      groupIds: memberships.map((g) => g.id),
      groupNames: memberships.map((g) => g.name),
      updatedAt: new Date().toISOString(),
    }

    this.users[index] = updatedUser
    this.saveToStorage()
    return updatedUser
  }

  /**
   * Toggles active/inactive status of a user.
   */
  toggleUserStatus(id: string | number): DashboardUser {
    const user = this.getUserById(id)
    if (!user) {
      throw new Error(`User with ID "${id}" was not found.`)
    }
    const nextStatus = user.status === 'active' ? 'inactive' : 'active'
    return this.updateUser(id, { status: nextStatus })
  }

  /**
   * Deletes multiple users by ID.
   */
  deleteUsers(ids: (string | number)[]): void {
    const idSet = new Set(ids.map(String))
    mockGroupsStore.removeUsersFromAllGroups(ids)
    this.users = this.users.filter((u) => !idSet.has(String(u.id)))
    this.saveToStorage()
  }

  /**
   * Resets users back to initial default seed state.
   */
  resetStore(): void {
    this.users = [...DEFAULT_SEED_USERS]
    this.saveToStorage()
  }
}

export const mockUsersStore = new MockUsersStore()
