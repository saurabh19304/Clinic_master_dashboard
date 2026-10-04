import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { ProtectedAppShell } from '../layout/ProtectedAppShell'

// Public Pages
import { LoginPage } from '@/features/auth/pages/LoginPage'

// Protected Pages
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { UsersPage } from '@/features/users/pages/UsersPage'
import { GroupsPage } from '@/features/groups/pages/GroupsPage'
import { DepartmentsPage } from '@/features/departments/pages/DepartmentsPage'
import { StaffPage } from '@/features/staff/pages/StaffPage'
import { DoctorsPage } from '@/features/doctors/pages/DoctorsPage'
import { PermissionsPage } from '@/features/permissions/pages/PermissionsPage'
import { ServicesPage } from '@/features/services/pages/ServicesPage'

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

  // Protected Routes
  {
    element: (
      <ProtectedRoute>
        <ProtectedAppShell />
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
        element: <UsersPage />,
      },
      {
        path: '/groups',
        element: <GroupsPage />,
      },
      {
        path: '/departments',
        element: <DepartmentsPage />,
      },
      {
        path: '/staff',
        element: <StaffPage />,
      },
      {
        path: '/doctors',
        element: <DoctorsPage />,
      },
      {
        path: '/permissions',
        element: <PermissionsPage />,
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
