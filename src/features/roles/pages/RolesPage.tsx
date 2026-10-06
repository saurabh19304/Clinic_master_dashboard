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
import { useRoles, useDeleteRoles } from '../hooks/useRoles'
import type { RoleDefinition } from '../types/roles.types'

/**
 * RolesPage: Master Settings Roles List matching the Figma design.
 *
 * Features:
 * - Back link to Master settings
 * - 2 Metric cards: "Total Entries" and "Active"
 * - Roles table with multi-select checkboxes, type, granted permissions count, users count, and edit action
 * - Bulk Delete with confirmation
 * - "+ Create Role" navigation
 */
export const RolesPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRoleIds, setSelectedRoleIds] = useState<(string | number)[]>([])
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [actionNotice, setActionNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const { data: roles = [], isLoading, isError, refetch } = useRoles({
    search: searchQuery || undefined,
  })

  const deleteRolesMutation = useDeleteRoles()

  const activeRolesCount = useMemo(
    () => roles.filter((r) => r.status !== 'inactive').length,
    [roles]
  )

  const handleDeleteConfirm = async () => {
    if (selectedRoleIds.length === 0) return

    try {
      await deleteRolesMutation.mutateAsync(selectedRoleIds)
      setActionNotice({
        type: 'success',
        message: `Successfully deleted ${selectedRoleIds.length} role(s).`,
      })
      setSelectedRoleIds([])
      setIsDeleteModalOpen(false)
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete selected roles.'
      setActionNotice({
        type: 'error',
        message: errorMessage,
      })
      setIsDeleteModalOpen(false)
    }
  }

  const columns: TableColumn<RoleDefinition>[] = [
    {
      id: 'name',
      header: 'ROLE NAME',
      cell: (role) => (
        <button
          type="button"
          onClick={() => navigate(`/roles/${role.id}/edit`)}
          className="font-bold text-[#0F56B3] hover:underline text-left cursor-pointer"
        >
          {role.name}
        </button>
      ),
    },
    {
      id: 'type',
      header: 'TYPE',
      cell: (role) => (
        <span className="text-xs font-medium text-slate-600">
          {role.type}
        </span>
      ),
    },
    {
      id: 'permissions',
      header: 'PERMISSIONS',
      cell: (role) => (
        <span className="text-xs font-medium text-slate-700">
          {role.permissions.length} Granted
        </span>
      ),
    },
    {
      id: 'users',
      header: 'USERS',
      cell: (role) => (
        <span className="text-xs text-slate-700">
          {role.usersCount ?? 0}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      align: 'right',
      width: '60px',
      cell: (role) => (
        <button
          type="button"
          onClick={() => navigate(`/roles/${role.id}/edit`)}
          aria-label={`Edit role ${role.name}`}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Pencil className="h-4 w-4" />
        </button>
      ),
    },
  ]

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 space-y-6 antialiased">
      {/* 1. Back Navigation */}
      <div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F56B3] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Master settings</span>
        </Link>
      </div>

      {/* 2. Feedback Notification Banner */}
      {actionNotice && (
        <div
          className={`flex items-center justify-between rounded-xl px-4 py-3 text-xs font-medium border ${
            actionNotice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span>{actionNotice.message}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* 3. Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <MetricCard
          title="Total Entries"
          value={roles.length}
          subtitle="Roles configured"
          variant="primary"
          icon={<Users className="h-5 w-5" />}
        />
        <MetricCard
          title="Active"
          value={activeRolesCount}
          subtitle="Currently in use"
          variant="success"
          icon={<Check className="h-5 w-5 stroke-[2.5]" />}
        />
      </div>

      {/* 4. Main Roles Card Container */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-5">
        {/* Header & Actions Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Roles</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Define sets of permissions that can be assigned to staff
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            {/* Search Input */}
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search roles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20 focus:border-[#0F56B3] w-36 sm:w-48 transition-all"
              />
            </div>

            {/* Delete Button */}
            <button
              type="button"
              disabled={selectedRoleIds.length === 0}
              onClick={() => setIsDeleteModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>

            {/* Create Role Button */}
            <button
              type="button"
              onClick={() => navigate('/roles/create')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F56B3] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0E4FA4] transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Create Role</span>
            </button>
          </div>
        </div>

        {/* Roles DataTable */}
        {isError ? (
          <div className="p-8 text-center text-xs text-red-600">
            <AlertCircle className="h-6 w-6 mx-auto mb-2 text-red-500" />
            <p>Unable to load roles. Please try again.</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 text-xs font-semibold text-[#0F56B3] underline cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={roles}
            keyExtractor={(role) => role.id}
            selectable={true}
            selectedIds={selectedRoleIds}
            onSelectionChange={setSelectedRoleIds}
            isLoading={isLoading}
            emptyState={
              <div className="py-8 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-700">No roles found</p>
                <p className="text-xs text-slate-400">
                  {searchQuery
                    ? `No roles matched "${searchQuery}".`
                    : 'Get started by creating your first healthcare role.'}
                </p>
              </div>
            }
          />
        )}
      </div>

      {/* 5. Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-slate-200 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Delete Roles?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete {selectedRoleIds.length} selected role(s)? This action
                will remove their privilege assignments.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteRolesMutation.isPending}
                onClick={handleDeleteConfirm}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                {deleteRolesMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
