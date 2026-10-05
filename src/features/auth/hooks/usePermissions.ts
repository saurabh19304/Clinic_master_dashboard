import { useMemo, useCallback } from 'react'
import { useDashboardContext } from '@/features/dashboard/hooks/useDashboardContext'

export type PermissionMatchMode = 'any' | 'all'

export interface UsePermissionsReturn {
  /**
   * Set of effective permissions granted in the active facility context.
   */
  permissions: Set<string>

  /**
   * Checks whether the user has access.
   * - If user possesses '*', always returns true.
   * - If a single permission string is provided, performs an exact match.
   * - If an array is provided, semantics are controlled by `matchMode` (default: 'any').
   *   - 'any': returns true if ANY of the permissions are granted.
   *   - 'all': returns true only if ALL of the permissions are granted.
   * - Null, undefined, or empty permissions fail closed (return false).
   */
  can: (
    permission: string | string[] | null | undefined,
    matchMode?: PermissionMatchMode
  ) => boolean

  /**
   * Explicit helper: returns true if user has wildcard '*' or AT LEAST ONE of the requested permissions.
   * Fails closed (returns false) if permissions array is empty, null, or undefined.
   */
  canAny: (permissions: string[] | null | undefined) => boolean

  /**
   * Explicit helper: returns true if user has wildcard '*' or ALL of the requested permissions.
   * Fails closed (returns false) if permissions array is empty, null, or undefined.
   */
  canAll: (permissions: string[] | null | undefined) => boolean

  /**
   * True only if user possesses confirmed superuser wildcard '*'.
   * Strictly derived from permissions, never inferred from role names or IDs.
   */
  isAdmin: boolean

  /**
   * Whether the dashboard context is currently loading.
   */
  isLoading: boolean
}

/**
 * usePermissions: Core facility-scoped authorization hook for Master Dashboard.
 *
 * Rules:
 * 1. Wildcard '*' grants access to all capabilities.
 * 2. Exact match for specific permission strings (e.g. can('dashboard.view')).
 * 3. Array semantics: defaults to 'any', explicitly configurable with 'all' or via canAny() / canAll().
 * 4. Fails closed on null, undefined, or empty permissions.
 * 5. Does not throw if context is temporarily unavailable or loading.
 * 6. Does not calculate inherited permissions or infer access from role names/IDs.
 */
export const usePermissions = (): UsePermissionsReturn => {
  const { data: context, isLoading } = useDashboardContext()

  const permissions = useMemo(() => {
    const rawList = context?.role?.permissions
    if (!Array.isArray(rawList)) {
      return new Set<string>()
    }
    return new Set<string>(
      rawList.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
    )
  }, [context?.role?.permissions])

  const isAdmin = useMemo(() => permissions.has('*'), [permissions])

  const canAny = useCallback(
    (perms: string[] | null | undefined): boolean => {
      if (!perms || perms.length === 0) {
        return false // fail closed
      }
      if (permissions.has('*')) {
        return true
      }
      return perms.some((p) => typeof p === 'string' && permissions.has(p))
    },
    [permissions]
  )

  const canAll = useCallback(
    (perms: string[] | null | undefined): boolean => {
      if (!perms || perms.length === 0) {
        return false // fail closed
      }
      if (permissions.has('*')) {
        return true
      }
      return perms.every((p) => typeof p === 'string' && permissions.has(p))
    },
    [permissions]
  )

  const can = useCallback(
    (
      permission: string | string[] | null | undefined,
      matchMode: PermissionMatchMode = 'any'
    ): boolean => {
      // Null, undefined, or empty fails closed
      if (!permission) {
        return false
      }

      if (permissions.has('*')) {
        return true
      }

      if (Array.isArray(permission)) {
        return matchMode === 'all' ? canAll(permission) : canAny(permission)
      }

      if (typeof permission === 'string' && permission.trim().length > 0) {
        return permissions.has(permission)
      }

      return false
    },
    [permissions, canAny, canAll]
  )

  return {
    permissions,
    can,
    canAny,
    canAll,
    isAdmin,
    isLoading,
  }
}
