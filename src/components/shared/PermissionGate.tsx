import React from 'react'
import { usePermissions } from '@/features/auth/hooks/usePermissions'

interface PermissionGateProps {
  permission: string | string[]
  children: React.ReactNode
  fallback?: React.ReactNode
  renderDisabled?: boolean
  matchMode?: 'any' | 'all'
}

/**
 * Declarative component-level permission gate.
 * Conditionally renders child content based on whether the authenticated user
 * has the required capability string in their active facility context.
 */
export const PermissionGate: React.FC<PermissionGateProps> = ({
  permission,
  children,
  fallback = null,
  renderDisabled = false,
  matchMode = 'any',
}) => {
  const { can, isLoading } = usePermissions()

  if (isLoading) {
    return null
  }

  const hasAccess = can(permission, matchMode)

  if (hasAccess) {
    return <>{children}</>
  }

  if (renderDisabled && React.isValidElement(children)) {
    const originalTitle = (children.props as { title?: string })?.title
    return React.cloneElement(children as React.ReactElement<{
      disabled?: boolean
      'aria-disabled'?: boolean
      title?: string
      className?: string
    }>, {
      disabled: true,
      'aria-disabled': true,
      title: originalTitle || 'Action restricted: missing required permission',
      className: `${(children.props as { className?: string })?.className || ''} opacity-60 cursor-not-allowed`,
    })
  }

  return <>{fallback}</>
}
