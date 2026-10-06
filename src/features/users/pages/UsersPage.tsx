import React, { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Users,
  Check,
  Plus,
  Pencil,
  ArrowLeft,
  Trash2,
  AlertCircle,
  Search,
} from 'lucide-react'
import { MetricCard } from '@/components/shared/MetricCard'
import { DataTable, type TableColumn } from '@/components/shared/DataTable'
import { StatusToggle } from '@/components/shared/StatusToggle'
import { useUsers, useDeleteUsers, useToggleUserStatus } from '../hooks/useUsers'
import { AVAILABLE_DEPARTMENTS } from '../services/mockUsersStore'
import type { DashboardUser } from '../types/users.types'

/**
 * UsersPage: Master Settings Users Directory matching Figma design.
 *
 * Features:
 * - Back link to Master settings
 * - 2 Metric cards: "Total Entries" and "Active"
 * - Search bar and Department/Status filters
 * - Users table with multi-select checkboxes, user avatar & details, department,
 *   role & permission count, groups, status toggle, and edit action
 * - Bulk Delete with confirmation dialog
 * - "+ Create User" navigation
 */
export const UsersPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState<string>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | 'active' | 'inactive'>('All')
  const [selectedUserIds, setSelectedUserIds] = useState<(string | number)[]>([])
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [actionNotice, setActionNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const { data: users = [], isLoading, isError, refetch } = useUsers({
    search: searchQuery || undefined,
    department: departmentFilter !== 'All' ? departmentFilter : undefined,
    status: statusFilter !== 'All' ? statusFilter : undefined,
  })

  const deleteUsersMutation = useDeleteUsers()
  const toggleStatusMutation = useToggleUserStatus()

  const activeUsersCount = useMemo(
    () => users.filter((u) => u.status === 'active').length,
    [users]
  )

  const handleDeleteConfirm = async () => {
    if (selectedUserIds.length === 0) return

    try {
      await deleteUsersMutation.mutateAsync(selectedUserIds)
      setActionNotice({
        type: 'success',
        message: `Successfully deleted ${selectedUserIds.length} user(s).`,
      })
      setSelectedUserIds([])
      setIsDeleteModalOpen(false)
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete selected users.'
      setActionNotice({
        type: 'error',
        message: errorMessage,
      })
      setIsDeleteModalOpen(false)
    }
  }

  const handleToggleStatus = async (user: DashboardUser) => {
    try {
      await toggleStatusMutation.mutateAsync(user.id)
      setActionNotice({
        type: 'success',
        message: `Updated status for ${user.name} to ${user.status === 'active' ? 'Inactive' : 'Active'}.`,
      })
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update user status.'
      setActionNotice({
        type: 'error',
        message: errorMessage,
      })
    }
  }

  const getUserInitials = (name: string): string => {
    const parts = name.replace(/^(dr|mr|mrs|ms)\.?\s+/i, '').trim().split(/\s+/)
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return parts[0]?.slice(0, 2).toUpperCase() || 'US'
  }

  const columns: TableColumn<DashboardUser>[] = [
    {
      id: 'user',
      header: 'USER',
      cell: (user) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 text-[#0F56B3] flex items-center justify-center text-xs font-bold shrink-0">
            {getUserInitials(user.name)}
          </div>
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => navigate(`/users/${user.id}/edit`)}
              className="font-bold text-[#0F56B3] hover:underline text-left cursor-pointer truncate block text-xs"
            >
              {user.name}
            </button>
            <p className="text-[11px] text-slate-500 truncate">
              {user.email} • {user.contact}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'department',
      header: 'DEPARTMENT',
      cell: (user) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
          {user.department || 'Unassigned'}
        </span>
      ),
    },
    {
      id: 'role',
      header: 'ROLE / PERMISSIONS',
      cell: (user) => (
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-slate-800">
            {user.assignedRoleName || 'Custom Role'}
          </span>
          <span className="text-[11px] text-slate-500">
            {user.permissions?.length ?? 0} Permissions
          </span>
        </div>
      ),
    },
    {
      id: 'groups',
      header: 'GROUP',
      cell: (user) => {
        if (!user.groupNames || user.groupNames.length === 0) {
          return <span className="text-xs text-slate-400">None</span>
        }
        return (
          <div className="flex flex-wrap gap-1">
            {user.groupNames.map((g) => (
              <span
                key={g}
                className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-[#0F56B3]"
              >
                {g}
              </span>
            ))}
          </div>
        )
      },
    },
    {
      id: 'status',
      header: 'STATUS',
      cell: (user) => (
        <StatusToggle
          checked={user.status === 'active'}
          onChange={() => handleToggleStatus(user)}
          label={user.status === 'active' ? 'Active' : 'Inactive'}
        />
      ),
    },
    {
      id: 'actions',
      header: 'ACTIONS',
      align: 'right',
      cell: (user) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            title="Edit User"
            onClick={() => navigate(`/users/${user.id}/edit`)}
            className="p-1 text-slate-400 hover:text-[#0F56B3] hover:bg-slate-100 rounded transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Delete User"
            onClick={() => {
              setSelectedUserIds([user.id])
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
      {/* Top Header / Breadcrumb navigation */}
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
              User Management
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage system users, departments, assigned roles, and operational groups.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {selectedUserIds.length > 0 && (
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg border border-rose-200 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Selected ({selectedUserIds.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/users/create')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0F56B3] hover:bg-[#0D4B9D] text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create User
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
          value={users.length}
          subtitle="All registered system accounts"
          icon={<Users className="w-4 h-4" />}
          variant="primary"
        />
        <MetricCard
          title="Active"
          value={activeUsersCount}
          subtitle="Users currently enabled"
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
              placeholder="Search by name, email, contact..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white transition-all text-slate-800 placeholder-slate-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Department Filter */}
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span className="font-medium text-slate-500">Department:</span>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="py-1 px-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3]"
              >
                <option value="All">All Departments</option>
                {AVAILABLE_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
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

        {/* Data Table with Multi-Selection */}
        <DataTable<DashboardUser>
          data={users}
          columns={columns}
          keyExtractor={(user) => user.id}
          selectable={true}
          selectedIds={selectedUserIds}
          onSelectionChange={setSelectedUserIds}
          isLoading={isLoading}
          emptyState={
            <div className="py-8 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-700">No users found</p>
              <p className="text-xs text-slate-400">
                {searchQuery
                  ? `No users matched "${searchQuery}".`
                  : 'Get started by creating your first healthcare user.'}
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
                <h3 className="font-bold text-sm text-slate-900">Delete User(s)?</h3>
                <p className="text-xs text-slate-500">
                  This action cannot be undone. Are you sure you want to remove {selectedUserIds.length} user(s)?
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
                disabled={deleteUsersMutation.isPending}
                className="px-3.5 py-1.5 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors shadow-xs cursor-pointer disabled:opacity-50"
              >
                {deleteUsersMutation.isPending ? 'Deleting...' : 'Delete'}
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
            <span>Failed to load users from the directory service.</span>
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
