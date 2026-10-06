import type { GroupDefinition, CreateGroupFormState, GroupsFilterParams } from '../types/groups.types'
import { mockRolesStore } from '@/features/roles/services/mockRolesStore'
import { mockUsersStore } from '@/features/users/services/mockUsersStore'

const STORAGE_KEY = 'welldone_mock_groups_store'

interface StoredGroupRecord {
  id: string | number
  name: string
  description?: string
  userIds: (string | number)[]
  roleIds: (string | number)[]
  status: 'active' | 'inactive'
  createdAt?: string
  updatedAt?: string
}

const DEFAULT_SEED_GROUPS: StoredGroupRecord[] = [
  {
    id: 'group-1',
    name: 'Reception Group',
    description: 'Front desk reception, visitor check-in, and patient triage coordination.',
    userIds: ['user-1', 'user-5'],
    roleIds: ['role-1'],
    status: 'active',
    createdAt: '2026-02-10T09:00:00Z',
  },
  {
    id: 'group-2',
    name: 'Doctor Group',
    description: 'Consultant physicians, attending specialists, and clinical fellows.',
    userIds: ['user-2', 'user-6'],
    roleIds: ['role-2'],
    status: 'active',
    createdAt: '2026-02-12T10:30:00Z',
  },
  {
    id: 'group-3',
    name: 'Nursing Team',
    description: 'Inpatient wards, ICU nursing, vitals tracking, and medication administration.',
    userIds: ['user-3'],
    roleIds: ['role-4'],
    status: 'active',
    createdAt: '2026-02-14T11:15:00Z',
  },
  {
    id: 'group-4',
    name: 'Accounts Group',
    description: 'Invoicing, receipts, payment collection, and revenue cycle operations.',
    userIds: ['user-4', 'user-5'],
    roleIds: ['role-5'],
    status: 'active',
    createdAt: '2026-02-16T14:20:00Z',
  },
  {
    id: 'group-5',
    name: 'Pharmacy Team',
    description: 'Drug dispensing, prescription verification, and inventory control.',
    userIds: ['user-7'],
    roleIds: ['role-6'],
    status: 'active',
    createdAt: '2026-02-22T13:00:00Z',
  },
]

class MockGroupsStore {
  private rawGroups: StoredGroupRecord[] = []

  constructor() {
    this.loadFromStorage()
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined') {
      this.rawGroups = [...DEFAULT_SEED_GROUPS]
      return
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.rawGroups = parsed
          return
        }
      }
    } catch {
      // Fallback on JSON parsing error
    }

    this.rawGroups = [...DEFAULT_SEED_GROUPS]
    this.saveToStorage()
  }

  private saveToStorage(): void {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.rawGroups))
    } catch {
      // Storage restricted or disabled
    }
  }

  /**
   * Resolves a raw stored group into a rich GroupDefinition with dynamically calculated
   * roles and inherited permissions: Group → Roles → Permissions.
   */
  private enrichGroup(raw: StoredGroupRecord): GroupDefinition {
    // Resolve attached roles from canonical mockRolesStore
    const attachedRoles = raw.roleIds
      .map((rid) => mockRolesStore.getRoleById(rid))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))

    // Derive effective inherited permissions: Group → Roles → Permissions
    const inheritedPermissionsSet = new Set<string>()
    for (const role of attachedRoles) {
      for (const perm of role.permissions) {
        inheritedPermissionsSet.add(perm)
      }
    }
    const inheritedPermissions = Array.from(inheritedPermissionsSet)

    // Resolve member users from canonical mockUsersStore
    const memberUsers = raw.userIds
      .map((uid) => mockUsersStore.getUserById(uid))
      .filter((u): u is NonNullable<typeof u> => Boolean(u))

    return {
      id: raw.id,
      name: raw.name,
      description: raw.description,
      userIds: raw.userIds,
      roleIds: raw.roleIds,
      status: raw.status,
      membersCount: raw.userIds.length,
      rolesCount: raw.roleIds.length,
      inheritedPermissionsCount: inheritedPermissions.length,
      memberUsers,
      attachedRoles,
      inheritedPermissions,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    }
  }

  /**
   * Retrieves all groups with optional search and status filtering.
   */
  getGroups(params?: GroupsFilterParams): GroupDefinition[] {
    let list = this.rawGroups.map((g) => this.enrichGroup(g))

    if (params?.search) {
      const q = params.search.toLowerCase().trim()
      list = list.filter((g) => {
        const matchesName = g.name.toLowerCase().includes(q)
        const matchesDesc = g.description?.toLowerCase().includes(q)
        const matchesRoles = g.attachedRoles?.some((r) => r.name.toLowerCase().includes(q))
        const matchesUsers = g.memberUsers?.some((u) => u.name.toLowerCase().includes(q))
        return matchesName || matchesDesc || matchesRoles || matchesUsers
      })
    }

    if (params?.status && params.status !== 'All') {
      list = list.filter((g) => g.status === params.status)
    }

    return list
  }

  /**
   * Retrieves a single group by ID.
   */
  getGroupById(id: string | number): GroupDefinition | undefined {
    const raw = this.rawGroups.find((g) => String(g.id) === String(id))
    return raw ? this.enrichGroup(raw) : undefined
  }

  /**
   * Creates a new operational group and synchronizes membership.
   */
  createGroup(input: CreateGroupFormState): GroupDefinition {
    const newId = `group-${Date.now()}`

    const newRaw: StoredGroupRecord = {
      id: newId,
      name: input.name.trim(),
      description: input.description?.trim(),
      userIds: input.userIds || [],
      roleIds: input.roleIds || [],
      status: input.status || 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    this.rawGroups.unshift(newRaw)
    this.saveToStorage()

    return this.enrichGroup(newRaw)
  }

  /**
   * Updates an existing operational group.
   */
  updateGroup(
    id: string | number,
    input: Partial<CreateGroupFormState> & { status?: 'active' | 'inactive' }
  ): GroupDefinition {
    const index = this.rawGroups.findIndex((g) => String(g.id) === String(id))
    if (index === -1) {
      throw new Error(`Group with ID "${id}" was not found.`)
    }

    const existing = this.rawGroups[index]

    const updatedRaw: StoredGroupRecord = {
      ...existing,
      name: input.name !== undefined ? input.name.trim() : existing.name,
      description: input.description !== undefined ? input.description?.trim() : existing.description,
      userIds: input.userIds !== undefined ? input.userIds : existing.userIds,
      roleIds: input.roleIds !== undefined ? input.roleIds : existing.roleIds,
      status: input.status !== undefined ? input.status : existing.status,
      updatedAt: new Date().toISOString(),
    }

    this.rawGroups[index] = updatedRaw
    this.saveToStorage()

    return this.enrichGroup(updatedRaw)
  }

  /**
   * Toggles active/inactive status of a group.
   */
  toggleGroupStatus(id: string | number): GroupDefinition {
    const group = this.getGroupById(id)
    if (!group) {
      throw new Error(`Group with ID "${id}" was not found.`)
    }
    const nextStatus = group.status === 'active' ? 'inactive' : 'active'
    return this.updateGroup(id, { status: nextStatus })
  }

  /**
   * Deletes one or more groups by ID.
   * NOTE: Deleting a group removes cohort membership; member users are NOT deleted.
   */
  deleteGroups(ids: (string | number)[]): void {
    const idSet = new Set(ids.map(String))
    this.rawGroups = this.rawGroups.filter((g) => !idSet.has(String(g.id)))
    this.saveToStorage()
  }

  /**
   * Authoritative membership lookup: derives a user's operational group memberships
   * directly from Group.userIds (Group → userIds is the single source of truth).
   */
  getGroupMembershipsForUser(userId: string | number): { id: string | number; name: string }[] {
    const uidStr = String(userId)
    return this.rawGroups
      .filter((g) => g.userIds.some((id) => String(id) === uidStr))
      .map((g) => ({ id: g.id, name: g.name }))
  }

  /**
   * Synchronizes Group.userIds when a user's group assignments are updated
   * via user provisioning/editing workflows.
   */
  syncUserMembership(userId: string | number, targetGroupIds: (string | number)[]): void {
    const uidStr = String(userId)
    const targetGidSet = new Set(targetGroupIds.map(String))

    let changed = false
    for (const group of this.rawGroups) {
      const gidStr = String(group.id)
      const shouldBeMember = targetGidSet.has(gidStr)
      const isMember = group.userIds.some((id) => String(id) === uidStr)

      if (shouldBeMember && !isMember) {
        group.userIds.push(userId)
        changed = true
      } else if (!shouldBeMember && isMember) {
        group.userIds = group.userIds.filter((id) => String(id) !== uidStr)
        changed = true
      }
    }

    if (changed) {
      this.saveToStorage()
    }
  }

  /**
   * Cleans up deleted user IDs from all Group.userIds sets, ensuring no dangling
   * ghost user IDs remain in group cohorts.
   */
  removeUsersFromAllGroups(userIds: (string | number)[]): void {
    const uidSet = new Set(userIds.map(String))
    let changed = false

    for (const group of this.rawGroups) {
      const initialCount = group.userIds.length
      group.userIds = group.userIds.filter((id) => !uidSet.has(String(id)))
      if (group.userIds.length !== initialCount) {
        changed = true
      }
    }

    if (changed) {
      this.saveToStorage()
    }
  }

  /**
   * Resets groups store to default seed state.
   */
  resetStore(): void {
    this.rawGroups = [...DEFAULT_SEED_GROUPS]
    this.saveToStorage()
  }
}

export const mockGroupsStore = new MockGroupsStore()
