import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { rolesService } from '../services/rolesService'
import type { CreateRoleFormState, RolesFilterParams } from '../types/roles.types'

export const ROLES_QUERY_KEY = ['roles'] as const

/**
 * Hook to retrieve the list of roles.
 */
export function useRoles(params?: RolesFilterParams) {
  return useQuery({
    queryKey: [...ROLES_QUERY_KEY, params],
    queryFn: () => rolesService.getRoles(params),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

/**
 * Hook to retrieve a single role by ID.
 */
export function useRole(id: string | number | undefined) {
  return useQuery({
    queryKey: [...ROLES_QUERY_KEY, 'detail', String(id)],
    queryFn: () => rolesService.getRoleById(id!),
    enabled: Boolean(id),
  })
}

/**
 * Mutation hook to create a new role template.
 */
export function useCreateRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateRoleFormState) => rolesService.createRole(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEY })
    },
  })
}

/**
 * Mutation hook to update an existing role template.
 */
export function useUpdateRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string | number
      input: Partial<CreateRoleFormState> & { status?: 'active' | 'inactive' }
    }) => rolesService.updateRole(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEY })
    },
  })
}

/**
 * Mutation hook to delete selected roles.
 */
export function useDeleteRoles() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ids: (string | number)[]) => rolesService.deleteRoles(ids),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEY })
    },
  })
}
