import React from 'react'
import { usePermissions, type PermissionMatchMode } from '@/features/auth/hooks/usePermissions'

export interface PermissionGateProps {
  permission: string | string[]
  children: React.ReactNode
  fallback?: React.ReactNode
  matchMode?: PermissionMatchMode
}

/**
 * PermissionGate: Declarative component-level permission gate.
 *
 * Behavior:
 * - Renders children when the active user has the required permission.
 * - Otherwise renders nothing by default (fallback defaults to null).
 * - Supports an optional fallback UI (e.g. <AccessDenied />).
 * - Fails closed when permission is undefined, context is loading, or unauthorized.
 */
export const PermissionGate: React.FC<PermissionGateProps> = ({
  permission,
  children,
  fallback = null,
  matchMode = 'any',
}) => {
  const { can, isLoading } = usePermissions()

  if (isLoading) {
    return null
  }

  if (can(permission, matchMode)) {
    return <>{children}</>
  }

  return <>{fallback}</>
}

