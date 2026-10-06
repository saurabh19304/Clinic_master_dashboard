import type { DashboardContext, DashboardBranch } from '../types/context.types'
import { normalizeDashboardContext } from '../types/context.types'
import type { DashboardPermissions } from '../types/permissions.types'
import { DEV_USERS } from '@/features/auth/config/devUsers'
import { useAuthStore } from '@/features/auth/stores/auth.store'

import {
  getStoredMockFacilityId,
  setStoredMockFacilityId,
} from '../utils/facilitySession'

/**
 * Fictional development facility definitions.
 */
const FACILITY_MAP: Record<number, DashboardBranch> = {
  101: {
    id: 101,
    name: 'Welldone Central Hospital',
    code: 'WCH-01',
    type: 'Multi-Specialty Hospital',
    location: 'Building A, Medical Enclave, Main City',
    status: 'Operational',
  },
  102: {
    id: 102,
    name: 'Welldone Express Clinic',
    code: 'WEC-02',
    type: 'Outpatient Clinic',
    location: 'Sector 4, West Wing Commercial Center',
    status: 'Operational',
  },
  103: {
    id: 103,
    name: 'East Wing Multi-Specialty Clinic',
    code: 'EWC-03',
    type: 'Multi-Specialty Clinic',
    location: 'Plot 42, Sunrise Boulevard, Sector 18',
    status: 'Operational',
  },
}

export interface MockPendingInvite {
  id: string | number
  branchName: string
  establishmentName: string
  address: string
  roleName: string
  status: 'pending' | 'accepted' | 'rejected'
}

const DEFAULT_PENDING_INVITES: Record<string, MockPendingInvite[]> = {
  '9999900004': [
    {
      id: 'inv-401',
      branchName: 'East Wing Multi-Specialty Clinic',
      establishmentName: 'Welldone Healthcare Network',
      address: 'Plot 42, Sunrise Boulevard, Sector 18',
      roleName: 'Consultant',
      status: 'pending',
    },
  ],
}

const getAcceptedInviteIds = (): string[] => {
  try {
    const raw = sessionStorage.getItem('welldone_mock_accepted_invites')
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

const getRejectedInviteIds = (): string[] => {
  try {
    const raw = sessionStorage.getItem('welldone_mock_rejected_invites')
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export const getMockPendingInvites = (contact: string): MockPendingInvite[] => {
  const invites = DEFAULT_PENDING_INVITES[contact] || []
  const accepted = getAcceptedInviteIds()
  const rejected = getRejectedInviteIds()
  return invites.filter((inv) => !accepted.includes(String(inv.id)) && !rejected.includes(String(inv.id)))
}

export const acceptMockPendingInvite = (_contact: string, inviteId: string | number): void => {
  const accepted = getAcceptedInviteIds()
  if (!accepted.includes(String(inviteId))) {
    sessionStorage.setItem('welldone_mock_accepted_invites', JSON.stringify([...accepted, String(inviteId)]))
  }
}

export const rejectMockPendingInvite = (_contact: string, inviteId: string | number): void => {
  const rejected = getRejectedInviteIds()
  if (!rejected.includes(String(inviteId))) {
    sessionStorage.setItem('welldone_mock_rejected_invites', JSON.stringify([...rejected, String(inviteId)]))
  }
}

/**
 * Updates the mock active facility ID in session storage.
 */
export const setMockActiveFacilityId = (id: number | string | null): void => {
  setStoredMockFacilityId(id)
}

/**
 * Retrieves the current mock active facility ID.
 */
export const getMockActiveFacilityId = (): number | string | null => {
  return getStoredMockFacilityId()
}

/**
 * Generates development-only mock dashboard context based on the active session.
 * Active ONLY when VITE_USE_MOCK_AUTH=true.
 */
export const getMockDashboardContext = async (): Promise<DashboardContext> => {
  // Artificial latency to mirror async network dispatch
  await new Promise((resolve) => setTimeout(resolve, 150))

  const accessToken = useAuthStore.getState().tokens?.access || ''
  const activeUser =
    DEV_USERS.find((u) => accessToken.includes(u.contact)) || DEV_USERS[0]

  const userFacilities = [...activeUser.facilities]
  const acceptedInvites = getAcceptedInviteIds()
  if (activeUser.contact === '9999900004' && acceptedInvites.includes('inv-401')) {
    userFacilities.push({ id: 103, name: 'East Wing Multi-Specialty Clinic' })
  }

  const availableBranches: DashboardBranch[] = userFacilities.map(
    (fac) =>
      FACILITY_MAP[fac.id] || {
        id: fac.id,
        name: fac.name,
        code: `FAC-${fac.id}`,
        type: 'Healthcare Facility',
        location: 'Main Medical Center',
        status: 'Operational',
      }
  )

  // Use explicitly selected mock facility if valid for this user; otherwise default to first facility
  const selectedFacilityId = getMockActiveFacilityId()
  const matchedBranch =
    selectedFacilityId !== null
      ? availableBranches.find((b) => String(b.id) === String(selectedFacilityId))
      : null

  const currentBranch = matchedBranch || availableBranches[0] || null

  let roleInfo = {
    id: 8,
    key: 'admin',
    name: activeUser.roleContext,
    permissions: ['*'],
  }
  let doctorInfo = null

  if (activeUser.contact === '9999900001') {
    // Admin / Owner
    roleInfo = {
      id: 8,
      key: 'admin',
      name: 'Facility Owner / Admin',
      permissions: ['*'],
    }
    doctorInfo = {
      id: 'doc-dev-001',
      name: activeUser.name,
      specialization: 'Internal Medicine / Executive Director',
    }
  } else if (activeUser.contact === '9999900002') {
    // Doctor
    roleInfo = {
      id: 4,
      key: 'doctor',
      name: 'Doctor',
      permissions: ['opd.view', 'patients.view', 'prescriptions.manage'],
    }
    doctorInfo = {
      id: 'doc-dev-002',
      name: activeUser.name,
      specialization: 'Cardiology',
    }
  } else if (activeUser.contact === '9999900003') {
    // Receptionist
    roleInfo = {
      id: 6,
      key: 'receptionist',
      name: 'Receptionist',
      permissions: ['reception.view', 'appointments.create', 'billing.view'],
    }
    doctorInfo = null
  } else if (activeUser.contact === '9999900004') {
    // User 4: either Unassigned or Consultant after invite accepted
    if (acceptedInvites.includes('inv-401')) {
      roleInfo = {
        id: 5,
        key: 'consultant',
        name: 'Consultant',
        permissions: ['opd.view', 'patients.view'],
      }
    } else {
      roleInfo = {
        id: 0,
        key: 'unassigned',
        name: 'Unassigned Practitioner',
        permissions: [],
      }
    }
    doctorInfo = null
  }

  const rawContext: DashboardContext = {
    user: {
      id: activeUser.id,
      name: activeUser.name,
      contact: activeUser.contact,
      email: `${activeUser.name.toLowerCase().replace(/[^a-z]/g, '.')}@welldonehealth.com`,
      username: activeUser.contact,
    },
    doctor: doctorInfo,
    role: roleInfo,
    currentBranch,
    availableBranches,
    current_branch: currentBranch,
    available_branches: availableBranches,
  }

  return normalizeDashboardContext(rawContext)
}

/**
 * Generates development-only mock dashboard permissions.
 * Active strictly when VITE_USE_MOCK_AUTH=true.
 */
export const getMockDashboardPermissions = async (): Promise<DashboardPermissions> => {
  const context = await getMockDashboardContext()
  const role = context.role
  const currentBranch = context.currentBranch

  return {
    facility_id: currentBranch?.id || 101,
    role: {
      id: role?.id || 8,
      key: role?.key || 'admin',
      label: role?.name || 'Administrator',
      source: 'facility_membership',
    },
    permissions: role?.permissions || ['*'],
    mapping_version: 'v1.0-mock',
  }
}
