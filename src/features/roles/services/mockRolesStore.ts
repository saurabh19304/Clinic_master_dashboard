import type { RoleDefinition, CreateRoleFormState, RolesFilterParams } from '../types/roles.types'

const STORAGE_KEY = 'welldone_mock_roles_store'

/**
 * Initial Roles Seed Data from Figma Master Settings Screenshots.
 * Total Entries: 6, Active: 6.
 */
const DEFAULT_SEED_ROLES: RoleDefinition[] = [
  {
    id: 'role-1',
    key: 'receptionist',
    name: 'Receptionist',
    type: 'Administrative',
    description: 'Front desk reception, visitor check-in, and patient triage coordination.',
    usersCount: 1,
    isPredefined: true,
    status: 'active',
    // 7 Granted permissions from mock catalog
    permissions: [
      'ipd_admission.read',
      'billing.read',
      'billing.write',
      'allotted_beds.read',
      'bed_management.read',
      'discharge_summary.read',
      'reporting.read',
    ],
    createdAt: '2026-09-01T09:00:00Z',
    updatedAt: '2026-10-01T10:30:00Z',
  },
  {
    id: 'role-2',
    key: 'nurse',
    name: 'Nurse',
    type: 'Clinical',
    description: 'Patient care, vitals charting, medication administration, and nurse notes.',
    usersCount: 2,
    isPredefined: true,
    status: 'active',
    // 5 Granted permissions from mock catalog
    permissions: [
      'nursing_station.read',
      'nursing_station.write',
      'nursing_station.edit',
      'allotted_beds.read',
      'treatment_plan.read',
    ],
    createdAt: '2026-09-01T09:00:00Z',
    updatedAt: '2026-10-01T10:30:00Z',
  },
  {
    id: 'role-3',
    key: 'doctor',
    name: 'Doctor',
    type: 'Clinical',
    description: 'Clinical assessments, inpatient rounds, treatment orders, and surgical scheduling.',
    usersCount: 1,
    isPredefined: true,
    status: 'active',
    // 13 Granted permissions from mock catalog
    permissions: [
      'doctor_ipd_desk.read',
      'doctor_ipd_desk.write',
      'doctor_ipd_desk.edit',
      'treatment_plan.read',
      'treatment_plan.write',
      'treatment_plan.edit',
      'ot_schedule.read',
      'ot_schedule.write',
      'laboratory.read',
      'laboratory.write',
      'discharge_summary.read',
      'discharge_summary.write',
      'discharge_summary.edit',
    ],
    createdAt: '2026-09-01T09:00:00Z',
    updatedAt: '2026-10-01T10:30:00Z',
  },
  {
    id: 'role-4',
    key: 'billing_executive',
    name: 'Billing Executive',
    type: 'Administrative',
    description: 'Tariff administration, invoicing, insurance claims, and cash collections.',
    usersCount: 1,
    isPredefined: true,
    status: 'active',
    // 5 Granted permissions from mock catalog
    permissions: [
      'billing.read',
      'billing.write',
      'billing.edit',
      'reporting.read',
      'reporting.write',
    ],
    createdAt: '2026-09-01T09:00:00Z',
    updatedAt: '2026-10-01T10:30:00Z',
  },
  {
    id: 'role-5',
    key: 'laboratory_technician',
    name: 'Laboratory Technician',
    type: 'Clinical',
    description: 'Diagnostic specimen intake, analyzer testing, and lab reports authorization.',
    usersCount: 4,
    isPredefined: true,
    status: 'active',
    // 4 Granted permissions from mock catalog
    permissions: [
      'laboratory.read',
      'laboratory.write',
      'laboratory.edit',
      'reporting.read',
    ],
    createdAt: '2026-09-05T09:00:00Z',
    updatedAt: '2026-10-01T10:30:00Z',
  },
  {
    id: 'role-6',
    key: 'mrd_officer',
    name: 'Medical Records Officer',
    type: 'Administrative',
    description: 'Medical record department indexing, physical case sheet archival, and retention.',
    usersCount: 1,
    isPredefined: true,
    status: 'active',
    // 4 Granted permissions from mock catalog
    permissions: [
      'mrd.read',
      'mrd.write',
      'mrd.edit',
      'reporting.read',
    ],
    createdAt: '2026-09-10T09:00:00Z',
    updatedAt: '2026-10-01T10:30:00Z',
  },
]

function readStorage(): RoleDefinition[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SEED_ROLES))
      return [...DEFAULT_SEED_ROLES]
    }
    return JSON.parse(raw) as RoleDefinition[]
  } catch {
    return [...DEFAULT_SEED_ROLES]
  }
}

function writeStorage(roles: RoleDefinition[]): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(roles))
  } catch {
    // Storage errors fail gracefully
  }
}

export const mockRolesStore = {
  getRoles(params?: RolesFilterParams): RoleDefinition[] {
    let roles = readStorage()

    if (params?.search) {
      const q = params.search.toLowerCase()
      roles = roles.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          (r.description && r.description.toLowerCase().includes(q))
      )
    }

    if (params?.type && params.type !== 'All') {
      roles = roles.filter((r) => r.type === params.type)
    }

    if (params?.status && params.status !== 'All') {
      roles = roles.filter((r) => r.status === params.status)
    }

    return roles
  },

  getRoleById(id: string | number): RoleDefinition | undefined {
    const roles = readStorage()
    return roles.find((r) => String(r.id) === String(id))
  },

  createRole(input: CreateRoleFormState): RoleDefinition {
    const roles = readStorage()
    const trimmedName = input.name.trim()

    // Key slug generation
    const key = trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '_')

    // Validation: prevent duplicate names
    const exists = roles.some((r) => r.name.toLowerCase() === trimmedName.toLowerCase())
    if (exists) {
      throw new Error(`A role named "${trimmedName}" already exists in this facility.`)
    }

    const newRole: RoleDefinition = {
      id: `role-${Date.now()}`,
      key,
      name: trimmedName,
      type: input.type,
      description: input.description?.trim(),
      usersCount: 0,
      isPredefined: false,
      status: 'active',
      permissions: [...input.permissions],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const updated = [newRole, ...roles]
    writeStorage(updated)
    return newRole
  },

  updateRole(
    id: string | number,
    input: Partial<CreateRoleFormState> & { status?: 'active' | 'inactive' }
  ): RoleDefinition {
    const roles = readStorage()
    const index = roles.findIndex((r) => String(r.id) === String(id))

    if (index === -1) {
      throw new Error(`Role with ID "${id}" was not found.`)
    }

    const existing = roles[index]
    const updatedName = input.name !== undefined ? input.name.trim() : existing.name

    // Check duplicate if name changed
    if (input.name && input.name.toLowerCase() !== existing.name.toLowerCase()) {
      const exists = roles.some(
        (r) => String(r.id) !== String(id) && r.name.toLowerCase() === updatedName.toLowerCase()
      )
      if (exists) {
        throw new Error(`A role named "${updatedName}" already exists.`)
      }
    }

    const updatedRole: RoleDefinition = {
      ...existing,
      name: updatedName,
      type: input.type ?? existing.type,
      description: input.description !== undefined ? input.description.trim() : existing.description,
      permissions: input.permissions ? [...input.permissions] : existing.permissions,
      status: input.status ?? existing.status,
      updatedAt: new Date().toISOString(),
    }

    roles[index] = updatedRole
    writeStorage(roles)
    return updatedRole
  },

  deleteRoles(ids: (string | number)[]): void {
    const stringIds = ids.map(String)
    const roles = readStorage()
    const remaining = roles.filter((r) => !stringIds.includes(String(r.id)))
    writeStorage(remaining)
  },
}
