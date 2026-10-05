import React from 'react'
import { usePermissions } from '@/features/auth/hooks/usePermissions'
import { AccessDenied } from '@/components/shared/AccessDenied'

interface PermissionRouteProps {
  permission: string | string[]
  children: React.ReactNode
}

/**
 * Route-level authorization guard.
 * Verifies that the authenticated user possesses the required facility-scoped
 * permission before rendering the target page. Renders AccessDenied if unauthorized.
 */
export const PermissionRoute: React.FC<PermissionRouteProps> = ({
  permission,
  children,
}) => {
  const { can, isLoading } = usePermissions()

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center p-12">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#0F56B3]/25 border-t-[#0F56B3]" />
      </div>
    )
  }

  if (!can(permission)) {
    return <AccessDenied requiredPermission={permission} />
  }

  return <>{children}</>
}
