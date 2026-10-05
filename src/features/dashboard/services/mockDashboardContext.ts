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

  const availableBranches: DashboardBranch[] = activeUser.facilities.map(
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
      permissions: [
        'dashboard.view',
        'dashboard_summary.view',
        'modules.view',
        'appointments.view',
        'opd.view',
        'patients.view',
        'prescriptions.manage',
      ],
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
      permissions: [
        'dashboard.view',
        'dashboard_summary.view',
        'modules.view',
        'appointments.view',
        'reception.view',
        'appointments.create',
        'billing.view',
      ],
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
