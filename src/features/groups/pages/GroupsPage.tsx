import React, { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  UsersRound,
  Check,
  Plus,
  Pencil,
  ArrowLeft,
  Trash2,
  AlertCircle,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { MetricCard } from '@/components/shared/MetricCard'
import { DataTable, type TableColumn } from '@/components/shared/DataTable'
import { StatusToggle } from '@/components/shared/StatusToggle'
import { useGroups, useDeleteGroups, useToggleGroupStatus } from '../hooks/useGroups'
import type { GroupDefinition } from '../types/groups.types'

/**
 * GroupsPage: Master Settings Groups Directory matching Figma design.
 *
 * Features:
 * - Back link to Master settings
 * - 2 Metric cards: "Total Entries" and "Active"
 * - Search bar and Status filter
 * - Groups table with multi-select checkboxes, members count & preview,
 *   attached roles, inherited permissions count, status toggle, and edit action
 * - Bulk Delete with confirmation modal
 * - "+ Create Group" navigation
 */
export const GroupsPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | 'active' | 'inactive'>('All')
  const [selectedGroupIds, setSelectedGroupIds] = useState<(string | number)[]>([])
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [actionNotice, setActionNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const { data: groups = [], isLoading, isError, refetch } = useGroups({
    search: searchQuery || undefined,
    status: statusFilter !== 'All' ? statusFilter : undefined,
  })

  const deleteGroupsMutation = useDeleteGroups()
  const toggleStatusMutation = useToggleGroupStatus()

  const activeGroupsCount = useMemo(
    () => groups.filter((g) => g.status === 'active').length,
    [groups]
  )

  const handleDeleteConfirm = async () => {
    if (selectedGroupIds.length === 0) return

    try {
      await deleteGroupsMutation.mutateAsync(selectedGroupIds)
      setActionNotice({
        type: 'success',
        message: `Successfully deleted ${selectedGroupIds.length} group(s).`,
      })
      setSelectedGroupIds([])
      setIsDeleteModalOpen(false)
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete selected groups.'
      setActionNotice({
        type: 'error',
        message: errorMessage,
      })
      setIsDeleteModalOpen(false)
    }
  }

  const handleToggleStatus = async (group: GroupDefinition) => {
    try {
      await toggleStatusMutation.mutateAsync(group.id)
      setActionNotice({
        type: 'success',
        message: `Updated status for ${group.name} to ${group.status === 'active' ? 'Inactive' : 'Active'}.`,
      })
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update group status.'
      setActionNotice({
        type: 'error',
        message: errorMessage,
      })
    }
  }

  const columns: TableColumn<GroupDefinition>[] = [
    {
      id: 'name',
      header: 'GROUP NAME',
      cell: (group) => (
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => navigate(`/groups/${group.id}/edit`)}
            className="font-bold text-[#0F56B3] hover:underline text-left cursor-pointer truncate block text-xs"
          >
            {group.name}
          </button>
          {group.description && (
            <p className="text-[11px] text-slate-500 truncate max-w-xs mt-0.5">
              {group.description}
            </p>
          )}
        </div>
      ),
    },
    {
      id: 'members',
      header: 'MEMBERS',
      cell: (group) => (
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
            <UsersRound className="w-3 h-3 text-slate-500" />
            {group.membersCount} {group.membersCount === 1 ? 'Member' : 'Members'}
          </span>
          {group.memberUsers && group.memberUsers.length > 0 && (
            <span className="text-[11px] text-slate-400 truncate max-w-[140px]">
              {group.memberUsers.map((u) => u.name.split(' ')[0]).join(', ')}
            </span>
          )}
        </div>
      ),
    },
    {
      id: 'roles',
      header: 'ATTACHED ROLES',
      cell: (group) => {
        if (!group.attachedRoles || group.attachedRoles.length === 0) {
          return <span className="text-xs text-slate-400">None attached</span>
        }
        return (
          <div className="flex flex-wrap gap-1">
            {group.attachedRoles.map((role) => (
              <span
                key={role.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-[#0F56B3]"
              >
                <ShieldCheck className="w-3 h-3" />
                {role.name}
              </span>
            ))}
          </div>
        )
      },
    },
    {
      id: 'permissions',
      header: 'INHERITED PRIVILEGES',
      cell: (group) => (
        <span className="text-xs font-semibold text-slate-700">
          {group.inheritedPermissionsCount} Inherited
        </span>
      ),
    },
    {
      id: 'status',
      header: 'STATUS',
      cell: (group) => (
        <StatusToggle
          checked={group.status === 'active'}
          onChange={() => handleToggleStatus(group)}
          label={group.status === 'active' ? 'Active' : 'Inactive'}
        />
      ),
    },
    {
      id: 'actions',
      header: 'ACTIONS',
      align: 'right',
      cell: (group) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            title="Edit Group"
            onClick={() => navigate(`/groups/${group.id}/edit`)}
            className="p-1 text-slate-400 hover:text-[#0F56B3] hover:bg-slate-100 rounded transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Delete Group"
            onClick={() => {
              setSelectedGroupIds([group.id])
              setIsDeleteModalOpen(true)
            }}
            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="flex-1 bg-slate-50 min-h-full p-4 lg:p-6 space-y-5">
      {/* Top Header */}
      <div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Master settings
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              User Groups
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Operational cohorts inheriting clinical and administrative role templates.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {selectedGroupIds.length > 0 && (
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg border border-rose-200 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Selected ({selectedGroupIds.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/groups/create')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0F56B3] hover:bg-[#0D4B9D] text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Group
            </button>
          </div>
        </div>
      </div>

      {/* Action Notification */}
      {actionNotice && (
        <div
          className={`flex items-center justify-between p-3 rounded-lg text-xs font-medium border ${
            actionNotice.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          <span>{actionNotice.message}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="text-slate-400 hover:text-slate-600 font-bold ml-2 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Entries"
          value={groups.length}
          subtitle="All configured operational groups"
          icon={<UsersRound className="w-4 h-4" />}
          variant="primary"
        />
        <MetricCard
          title="Active"
          value={activeGroupsCount}
          subtitle="Groups currently operational"
          icon={<Check className="w-4 h-4" />}
          variant="success"
        />
      </div>

      {/* Table & Controls Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Search & Filter Toolbar */}
        <div className="p-4 border-b border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by group name, role, member..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white transition-all text-slate-800 placeholder-slate-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span className="font-medium text-slate-500">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | 'active' | 'inactive')}
                className="py-1 px-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3]"
              >
                <option value="All">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <DataTable<GroupDefinition>
          data={groups}
          columns={columns}
          keyExtractor={(group) => group.id}
          selectable={true}
          selectedIds={selectedGroupIds}
          onSelectionChange={setSelectedGroupIds}
          isLoading={isLoading}
          emptyState={
            <div className="py-8 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-700">No groups found</p>
              <p className="text-xs text-slate-400">
                {searchQuery
                  ? `No groups matched "${searchQuery}".`
                  : 'Get started by creating your first operational team.'}
              </p>
            </div>
          }
        />
      </div>

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-9 h-9 rounded-full bg-rose-50 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Delete Group(s)?</h3>
                <p className="text-xs text-slate-500">
                  This action cannot be undone. Are you sure you want to remove {selectedGroupIds.length} group(s)?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleteGroupsMutation.isPending}
                className="px-3.5 py-1.5 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors shadow-xs cursor-pointer disabled:opacity-50"
              >
                {deleteGroupsMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error state fallback */}
      {isError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between text-xs text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Failed to load user groups from the directory service.</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="font-semibold underline hover:text-rose-900 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  )
}
