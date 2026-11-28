import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { groupsService } from '../services/groupsService'
import type { CreateGroupFormState, GroupsFilterParams } from '../types/groups.types'
import { USERS_QUERY_KEY } from '@/features/users/hooks/useUsers'

export const GROUPS_QUERY_KEY = ['groups'] as const

/**
 * Hook to retrieve the list of groups.
 */
export function useGroups(params?: GroupsFilterParams) {
  return useQuery({
    queryKey: [...GROUPS_QUERY_KEY, params],
    queryFn: () => groupsService.getGroups(params),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

/**
 * Hook to retrieve a single group by ID.
 */
export function useGroup(id: string | number | undefined) {
  return useQuery({
    queryKey: [...GROUPS_QUERY_KEY, 'detail', String(id)],
    queryFn: () => groupsService.getGroupById(id!),
    enabled: Boolean(id),
  })
}

/**
 * Mutation hook to create a new group.
 */
export function useCreateGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateGroupFormState) => groupsService.createGroup(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GROUPS_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY })
    },
  })
}

/**
 * Mutation hook to update an existing group.
 */
export function useUpdateGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string | number
      input: Partial<CreateGroupFormState> & { status?: 'active' | 'inactive' }
    }) => groupsService.updateGroup(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GROUPS_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY })
    },
  })
}

/**
 * Mutation hook to toggle a group's active status.
 */
export function useToggleGroupStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string | number) => groupsService.toggleGroupStatus(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GROUPS_QUERY_KEY })
    },
  })
}

/**
 * Mutation hook to delete selected groups.
 */
export function useDeleteGroups() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ids: (string | number)[]) => groupsService.deleteGroups(ids),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GROUPS_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY })
    },
  })
}
