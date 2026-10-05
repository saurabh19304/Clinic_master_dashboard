import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { FacilityContextGuard } from '@/features/dashboard/components/facility/FacilityContextGuard'
import { ProtectedAppShell } from '../layout/ProtectedAppShell'

// Public Pages
import { LoginPage } from '@/features/auth/pages/LoginPage'

// Facility Selection Page
import { FacilitySelectionPage } from '@/features/dashboard/pages/FacilitySelectionPage'

// Protected Pages
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { UsersPage } from '@/features/users/pages/UsersPage'
import { GroupsPage } from '@/features/groups/pages/GroupsPage'
import { DepartmentsPage } from '@/features/departments/pages/DepartmentsPage'
import { StaffPage } from '@/features/staff/pages/StaffPage'
import { DoctorsPage } from '@/features/doctors/pages/DoctorsPage'
import { PermissionsPage } from '@/features/permissions/pages/PermissionsPage'
import { ServicesPage } from '@/features/services/pages/ServicesPage'
import { PermissionRoute } from './PermissionRoute'

/**
 * Master Dashboard Application Route Tree:
 *
 * Public Routes:
 * - /login        -> Master Dashboard login screen (placeholder for Step 2)
 *
 * Protected Routes (Wrapped in ProtectedRoute & ProtectedAppShell):
 * - /             -> Redirects to /dashboard
 * - /dashboard    -> Master Dashboard operational console & customizable widget canvas
 * - /users        -> User Directory & Account Management
 * - /groups       -> User Group Management (Doctor Group, Nurse Group, Reception Group)
 * - /departments  -> Department Configuration & Staff Allocation
 * - /staff        -> Staff Directory & Shift Assignments
 * - /doctors      -> Doctor Roster, Specialties & Consultation Rights
 * - /permissions  -> Role-to-Permission Policies & Access Matrix
 * - /services     -> Service Catalog (OPD, IPD, Billing, Common Services)
 * - *             -> Catch-all fallback, redirects to /dashboard
 */
export const router = createBrowserRouter([
  // Public Routes
  {
    path: '/login',
    element: <LoginPage />,
  },

  // Dedicated Facility Selection Flow
  {
    path: '/select-facility',
    element: (
      <ProtectedRoute>
        <FacilitySelectionPage />
      </ProtectedRoute>
    ),
  },

  // Protected Routes
  {
    element: (
      <ProtectedRoute>
        <FacilityContextGuard>
          <ProtectedAppShell />
        </FacilityContextGuard>
      </ProtectedRoute>
    ),
    children: [
      {
        path: '/',
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: '/dashboard',
        element: <DashboardPage />,
      },
      {
        path: '/users',
        element: (
          <PermissionRoute permission="users.view">
            <UsersPage />
          </PermissionRoute>
        ),
      },
      {
        path: '/groups',
        element: (
          <PermissionRoute permission="groups.view">
            <GroupsPage />
          </PermissionRoute>
        ),
      },
      {
        path: '/departments',
        element: (
          <PermissionRoute permission="departments.view">
            <DepartmentsPage />
          </PermissionRoute>
        ),
      },
      {
        path: '/staff',
        element: (
          <PermissionRoute permission="staff.view">
            <StaffPage />
          </PermissionRoute>
        ),
      },
      {
        path: '/doctors',
        element: (
          <PermissionRoute permission="doctors.view">
            <DoctorsPage />
          </PermissionRoute>
        ),
      },
      {
        path: '/permissions',
        element: (
          <PermissionRoute permission="permissions.manage">
            <PermissionsPage />
          </PermissionRoute>
        ),
      },
      {
        path: '/services',
        element: <ServicesPage />,
      },
      {
        path: '*',
        element: <Navigate to="/dashboard" replace />,
      },
    ],
  },
])
