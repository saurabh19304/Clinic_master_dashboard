import React from 'react'
import { usePermissions, type PermissionMatchMode } from '@/features/auth/hooks/usePermissions'
import { AccessDenied } from '@/components/shared/AccessDenied'

export interface PermissionRouteProps {
  permission: string | string[]
  children: React.ReactNode
  matchMode?: PermissionMatchMode
}

/**
 * PermissionRoute: Route-level authorization guard.
 *
 * Behavior:
 * - Verifies that the authenticated user possesses the required facility-scoped
 *   permission before rendering the target page.
 * - Renders AccessDenied (403 Forbidden) if unauthorized.
 * - Does NOT redirect to /login.
 *
 * Architecture Hierarchy:
 *   Authentication (ProtectedRoute)
 *       ↓
 *   Facility Context (FacilityContextGuard)
 *       ↓
 *   Authorization (PermissionRoute)
 *       ↓
 *   Application Page
 */
export const PermissionRoute: React.FC<PermissionRouteProps> = ({
  permission,
  children,
  matchMode = 'any',
}) => {
  const { can, isLoading } = usePermissions()

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center p-12">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#0F56B3]/25 border-t-[#0F56B3]" />
      </div>
    )
  }

  if (!can(permission, matchMode)) {
    return <AccessDenied />
  }

  return <>{children}</>
}

