import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usersService } from '../services/usersService'
import type { CreateUserFormState, UsersFilterParams } from '../types/users.types'
import { GROUPS_QUERY_KEY } from '@/features/groups/hooks/useGroups'

export const USERS_QUERY_KEY = ['users'] as const

/**
 * Hook to retrieve the list of users with optional filtering.
 */
export function useUsers(params?: UsersFilterParams) {
  return useQuery({
    queryKey: [...USERS_QUERY_KEY, params],
    queryFn: () => usersService.getUsers(params),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

/**
 * Hook to retrieve a single user by ID.
 */
export function useUser(id: string | number | undefined) {
  return useQuery({
    queryKey: [...USERS_QUERY_KEY, 'detail', String(id)],
    queryFn: () => usersService.getUserById(id!),
    enabled: Boolean(id),
  })
}

/**
 * Mutation hook to create a new user.
 */
export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateUserFormState) => usersService.createUser(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: GROUPS_QUERY_KEY })
    },
  })
}

/**
 * Mutation hook to update an existing user.
 */
export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string | number
      input: Partial<CreateUserFormState> & { status?: 'active' | 'inactive' }
    }) => usersService.updateUser(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: GROUPS_QUERY_KEY })
    },
  })
}

/**
 * Mutation hook to toggle a user's active status.
 */
export function useToggleUserStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string | number) => usersService.toggleUserStatus(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY })
    },
  })
}

/**
 * Mutation hook to delete selected users.
 */
export function useDeleteUsers() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ids: (string | number)[]) => usersService.deleteUsers(ids),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: GROUPS_QUERY_KEY })
    },
  })
}
