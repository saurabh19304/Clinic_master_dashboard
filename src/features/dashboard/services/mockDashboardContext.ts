import type { DashboardContext, DashboardBranch } from '../types/context.types'
import { normalizeDashboardContext } from '../types/context.types'
import type { DashboardPermissions } from '../types/permissions.types'
import type { DashboardModules } from '../types/modules.types'
import type { DashboardSummary } from '../types/summary.types'
import type {
  DashboardAppointmentsData,
  DashboardAppointmentsParams,
  DashboardAppointmentItem,
} from '../types/appointments.types'
import type {
  DashboardFootfallData,
  DashboardFootfallParams,
  DashboardFootfallSeriesItem,
  DashboardFootfallTotals,
} from '../types/footfall.types'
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

/**
 * Generates development-only mock dashboard modules.
 * Active strictly when VITE_USE_MOCK_AUTH=true.
 */
export const getMockDashboardModules = async (): Promise<DashboardModules> => {
  await new Promise((resolve) => setTimeout(resolve, 60))
  return {
    modules: [
      {
        key: 'opd_appointments',
        label: 'OPD Appointments',
        path: '/equeue',
        permission: 'opd_appointments_module.view',
      },
      {
        key: 'opd_registry',
        label: 'OPD Registry',
        path: '/opd-register',
        permission: 'opd_registry_module.view',
      },
      {
        key: 'patient_profiles',
        label: 'Patient Profiles',
        path: '/patient-profiles',
        permission: 'patient_profiles_module.view',
      },
      {
        key: 'abha',
        label: 'ABHA Dashboard',
        path: '/abha',
        permission: 'abha_module.view',
      },
      {
        key: 'billing',
        label: 'Billing',
        path: '/billing',
        permission: 'billing_module.view',
      },
    ],
  }
}

/**
 * Generates development-only mock dashboard summary.
 * Active strictly when VITE_USE_MOCK_AUTH=true.
 */
export const getMockDashboardSummary = async (): Promise<DashboardSummary> => {
  await new Promise((resolve) => setTimeout(resolve, 80))
  const context = await getMockDashboardContext()
  const branch = context.currentBranch

  return {
    facility: {
      id: branch?.id || 101,
      establishment_name: 'Welldone Healthcare Network',
      branch_name: branch?.name || 'Welldone Central Hospital',
    },
    user: {
      name: context.user?.name || 'Staff User',
    },
    doctor: context.doctor
      ? {
          id: context.doctor.id || 'doc-dev-001',
          display_name: context.doctor.name || 'Dr. Practitioner',
          specialty: context.doctor.specialization || 'General Medicine',
        }
      : null,
    role: {
      id: context.role?.id || 8,
      key: context.role?.key || 'admin',
      label: context.role?.name || 'Administrator',
    },
    counts: {
      total: 130,
      completed: 110,
      open: 12,
      in_review: 5,
      delayed: 3,
      first_visit_completed: 42,
      returning_completed: 68,
    },
    completed_percentage: 84.6,
    generated_at: new Date().toISOString(),
  }
}

/**
 * Generates development-only mock appointments matching the confirmed BFF contract.
 * Active strictly when VITE_USE_MOCK_AUTH=true.
 */
export const getMockDashboardAppointments = async (
  params?: DashboardAppointmentsParams
): Promise<DashboardAppointmentsData> => {
  await new Promise((resolve) => setTimeout(resolve, 90))

  const todayStr = new Date().toISOString().split('T')[0]
  const mockItems: DashboardAppointmentItem[] = [
    {
      id: 'apt-001',
      appointment_number: 'OPD-101',
      date: todayStr,
      time: '09:00 AM',
      patient: { name: 'Aarav Sharma' },
      doctor: { name: 'Dr. Amit Sharma' },
      status: 'completed',
      mode: 'In-Person',
      type: 'General Checkup',
    },
    {
      id: 'apt-002',
      appointment_number: 'OPD-102',
      date: todayStr,
      time: '09:30 AM',
      patient: { name: 'Meera Iyer' },
      doctor: { name: 'Dr. Amit Sharma' },
      status: 'completed',
      mode: 'In-Person',
      type: 'Follow-up',
    },
    {
      id: 'apt-003',
      appointment_number: 'OPD-103',
      date: todayStr,
      time: '10:00 AM',
      patient: { name: 'Rohan Gupta' },
      doctor: { name: 'Dr. Sunita Rao' },
      status: 'in_review',
      mode: 'In-Person',
      type: 'Clinical Consult',
    },
    {
      id: 'apt-004',
      appointment_number: 'OPD-104',
      date: todayStr,
      time: '10:15 AM',
      patient: { name: 'Ananya Verma' },
      doctor: { name: 'Dr. Amit Sharma' },
      status: 'delayed',
      mode: 'In-Person',
      type: 'Follow-up',
    },
    {
      id: 'apt-005',
      appointment_number: 'OPD-105',
      date: todayStr,
      time: '10:45 AM',
      patient: { name: 'Vikram Joshi' },
      doctor: { name: 'Dr. Sunita Rao' },
      status: 'open',
      mode: 'In-Person',
      type: 'New Visit',
    },
    {
      id: 'apt-006',
      appointment_number: 'OPD-106',
      date: todayStr,
      time: '11:15 AM',
      patient: { name: 'Deepa Patel' },
      doctor: { name: 'Dr. Amit Sharma' },
      status: 'upcoming',
      mode: 'In-Person',
      type: 'Follow-up',
    },
    {
      id: 'apt-007',
      appointment_number: 'OPD-107',
      date: todayStr,
      time: '11:45 AM',
      patient: { name: 'Karan Singh' },
      doctor: { name: 'Dr. Sunita Rao' },
      status: 'upcoming',
      mode: 'In-Person',
      type: 'Clinical Consult',
    },
  ]

  let filtered = [...mockItems]

  if (params?.status) {
    const statusSet = new Set(
      Array.isArray(params.status)
        ? params.status.map(String)
        : params.status.split(',').map((s) => s.trim())
    )
    filtered = filtered.filter((a) => statusSet.has(a.status))
  }

  if (params?.doctor) {
    const docQuery = String(params.doctor).toLowerCase()
    filtered = filtered.filter((a) => a.doctor.name.toLowerCase().includes(docQuery))
  }

  const page = params?.page || 1
  const limit = Math.min(params?.limit || 10, 50)
  const startIndex = (page - 1) * limit
  const paginated = filtered.slice(startIndex, startIndex + limit)

  return {
    appointments: paginated,
    total: filtered.length,
    page,
    limit,
    total_pages: Math.ceil(filtered.length / limit) || 1,
  }
}

/**
 * Generates development-only mock footfall data matching the confirmed BFF contract.
 * Active strictly when VITE_USE_MOCK_AUTH=true.
 */
export const getMockDashboardFootfall = async (
  params?: DashboardFootfallParams
): Promise<DashboardFootfallData> => {
  await new Promise((resolve) => setTimeout(resolve, 90))

  const isHourly = params?.interval === 'hour'

  const series: DashboardFootfallSeriesItem[] = isHourly
    ? [
        { datetime: '09:00', completed: 8, first_visit: 3, returning: 5 },
        { datetime: '10:00', completed: 15, first_visit: 6, returning: 9 },
        { datetime: '11:00', completed: 22, first_visit: 9, returning: 13 },
        { datetime: '12:00', completed: 18, first_visit: 7, returning: 11 },
        { datetime: '13:00', completed: 10, first_visit: 4, returning: 6 },
        { datetime: '14:00', completed: 14, first_visit: 5, returning: 9 },
        { datetime: '15:00', completed: 12, first_visit: 4, returning: 8 },
        { datetime: '16:00', completed: 8, first_visit: 3, returning: 5 },
      ]
    : [
        { date: '2026-10-01', completed: 32, first_visit: 12, returning: 20 },
        { date: '2026-10-02', completed: 45, first_visit: 18, returning: 27 },
        { date: '2026-10-03', completed: 38, first_visit: 14, returning: 24 },
        { date: '2026-10-04', completed: 29, first_visit: 10, returning: 19 },
        { date: '2026-10-05', completed: 52, first_visit: 21, returning: 31 },
        { date: '2026-10-06', completed: 48, first_visit: 19, returning: 29 },
        { date: '2026-10-07', completed: 41, first_visit: 15, returning: 26 },
      ]

  const totals: DashboardFootfallTotals = {
    completed: 285,
    first_visit: 109,
    returning: 176,
    open: 14,
    cancelled: 6,
  }

  return {
    series,
    totals,
    start_date: params?.start_date,
    end_date: params?.end_date,
    interval: params?.interval || 'day',
  }
}
