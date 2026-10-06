import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { FacilityContextGuard } from '@/features/dashboard/components/facility/FacilityContextGuard'
import { ProtectedAppShell } from '../layout/ProtectedAppShell'

// Public Pages
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { AcceptInvitePage } from '@/features/auth/pages/AcceptInvitePage'

// Facility Selection Page
import { FacilitySelectionPage } from '@/features/dashboard/pages/FacilitySelectionPage'

// Protected Pages
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { UsersPage } from '@/features/users/pages/UsersPage'
import { CreateUserPage } from '@/features/users/pages/CreateUserPage'
import { EditUserPage } from '@/features/users/pages/EditUserPage'
import { GroupsPage } from '@/features/groups/pages/GroupsPage'
import { CreateGroupPage } from '@/features/groups/pages/CreateGroupPage'
import { EditGroupPage } from '@/features/groups/pages/EditGroupPage'
import { DepartmentsPage } from '@/features/departments/pages/DepartmentsPage'
import { StaffPage } from '@/features/staff/pages/StaffPage'
import { DoctorsPage } from '@/features/doctors/pages/DoctorsPage'
import { ServicesPage } from '@/features/services/pages/ServicesPage'
import { RolesPage } from '@/features/roles/pages/RolesPage'
import { CreateRolePage } from '@/features/roles/pages/CreateRolePage'
import { EditRolePage } from '@/features/roles/pages/EditRolePage'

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
  {
    path: '/accept-invite',
    element: <AcceptInvitePage />,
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
      // RBAC_BACKEND_CONTRACT_PENDING: Backend authorization keys for administrative pages
      // (/users, /groups, /departments, /staff, /doctors, /permissions) are not yet confirmed by the backend.
      // In accordance with Phase 3 specifications, we do not invent fake permission strings (e.g. 'users.view').
      // These routes remain guarded by ProtectedRoute and FacilityContextGuard.
      {
        path: '/users',
        element: <UsersPage />,
      },
      {
        path: '/users/create',
        element: <CreateUserPage />,
      },
      {
        path: '/users/:id/edit',
        element: <EditUserPage />,
      },
      {
        path: '/groups',
        element: <GroupsPage />,
      },
      {
        path: '/groups/create',
        element: <CreateGroupPage />,
      },
      {
        path: '/groups/:id/edit',
        element: <EditGroupPage />,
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
        path: '/roles',
        element: <RolesPage />,
      },
      {
        path: '/roles/create',
        element: <CreateRolePage />,
      },
      {
        path: '/roles/:id/edit',
        element: <EditRolePage />,
      },
      {
        path: '/permissions',
        element: <Navigate to="/roles" replace />,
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
