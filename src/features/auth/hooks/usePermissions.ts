import { useMemo } from 'react'
import { useDashboardContext } from '@/features/dashboard/hooks/useDashboardContext'

export interface UsePermissionsReturn {
  permissions: Set<string>
  can: (permission: string | string[], matchMode?: 'any' | 'all') => boolean
  roleKey: string | null
  roleName: string | null
  isAdmin: boolean
  isLoading: boolean
}

/**
 * usePermissions: Unified authorization hook for Master Dashboard.
 * Reads effective facility-scoped permissions from the authenticated dashboard context.
 *
 * Rules:
 * - Wildcard '*' grants access to all capabilities (Admin / Facility Owner).
 * - Matching handles both single permission string and array of permission strings.
 * - Does NOT hardcode numeric role checks.
 */
export const usePermissions = (): UsePermissionsReturn => {
  const { data: context, isLoading } = useDashboardContext()

  const role = context?.role
  const roleName = role?.name ?? null
  const roleKey =
    role?.key ??
    (roleName ? roleName.toLowerCase().replace(/[^a-z0-9]+/g, '_') : null)

  const permissions = useMemo(() => new Set(role?.permissions ?? []), [role?.permissions])

  const isAdmin = useMemo(() => {
    return (
      permissions.has('*') ||
      roleKey === 'admin' ||
      roleKey === 'facility_owner_admin' ||
      roleKey === 'doctor_owner'
    )
  }, [permissions, roleKey])

  const can = useMemo(() => {
    return (permission: string | string[], matchMode: 'any' | 'all' = 'any'): boolean => {
      // Superuser wildcard grants full capability
      if (permissions.has('*')) {
        return true
      }

      if (Array.isArray(permission)) {
        if (permission.length === 0) return true
        return matchMode === 'all'
          ? permission.every((p) => permissions.has(p))
          : permission.some((p) => permissions.has(p))
      }

      return permissions.has(permission)
    }
  }, [permissions])

  return {
    permissions,
    can,
    roleKey,
    roleName,
    isAdmin,
    isLoading,
  }
}
