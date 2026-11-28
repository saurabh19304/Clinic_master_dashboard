import React, { useState, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, UsersRound, ShieldCheck, Search, Check } from 'lucide-react'
import { WizardStepper, type WizardStepItem } from '@/components/shared/WizardStepper'
import { SelectableCard } from '@/components/shared/SelectableCard'
import { StatusToggle } from '@/components/shared/StatusToggle'
import { useRoles } from '@/features/roles/hooks/useRoles'
import { useUsers } from '@/features/users/hooks/useUsers'
import { useGroup, useUpdateGroup } from '../hooks/useGroups'
import type { GroupDefinition, CreateGroupFormState } from '../types/groups.types'
import type { RoleDefinition } from '@/features/roles/types/roles.types'
import type { DashboardUser } from '@/features/users/types/users.types'

const WIZARD_STEPS: WizardStepItem[] = [
  { id: 1, label: 'Edit Group Name' },
  { id: 2, label: 'Manage Users' },
  { id: 3, label: 'Attach Roles' },
]

interface GroupEditFormProps {
  group: GroupDefinition
  roles: RoleDefinition[]
  users: DashboardUser[]
}

const GroupEditForm: React.FC<GroupEditFormProps> = ({ group, roles, users }) => {
  const navigate = useNavigate()
  const updateGroupMutation = useUpdateGroup()

  const [currentStep, setCurrentStep] = useState<number>(1)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [userSearchQuery, setUserSearchQuery] = useState('')
  const [status, setStatus] = useState<'active' | 'inactive'>(() => group.status)

  const [formData, setFormData] = useState<CreateGroupFormState>(() => ({
    name: group.name,
    description: group.description || '',
    userIds: [...group.userIds],
    roleIds: [...group.roleIds],
    status: group.status,
  }))

  const filteredUsers = useMemo(() => {
    if (!userSearchQuery.trim()) return users
    const q = userSearchQuery.toLowerCase()
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.department && u.department.toLowerCase().includes(q)) ||
        (u.assignedRoleName && u.assignedRoleName.toLowerCase().includes(q))
    )
  }, [users, userSearchQuery])

  const selectedRoles = useMemo(() => {
    return roles.filter((r) => formData.roleIds.includes(r.id))
  }, [roles, formData.roleIds])

  // Derive unique effective permissions from selected roles: Group → Roles → Permissions
  const inheritedPermissions = useMemo(() => {
    const set = new Set<string>()
    for (const r of selectedRoles) {
      for (const p of r.permissions) {
        set.add(p)
      }
    }
    return Array.from(set)
  }, [selectedRoles])

  const handleToggleUser = (userId: string | number) => {
    setFormData((prev) => ({
      ...prev,
      userIds: prev.userIds.includes(userId)
        ? prev.userIds.filter((id) => id !== userId)
        : [...prev.userIds, userId],
    }))
  }

  const handleToggleAllVisibleUsers = () => {
    const visibleIds = filteredUsers.map((u) => u.id)
    const allSelected = visibleIds.every((id) => formData.userIds.includes(id))

    setFormData((prev) => ({
      ...prev,
      userIds: allSelected
        ? prev.userIds.filter((id) => !visibleIds.includes(id))
        : Array.from(new Set([...prev.userIds, ...visibleIds])),
    }))
  }

  const handleToggleRole = (roleId: string | number) => {
    setFormData((prev) => ({
      ...prev,
      roleIds: prev.roleIds.includes(roleId)
        ? prev.roleIds.filter((id) => id !== roleId)
        : [...prev.roleIds, roleId],
    }))
  }

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError(null)

    if (!formData.name.trim()) {
      setValidationError('Group name is required.')
      return
    }

    setCurrentStep(2)
  }

  const handleStep2Next = () => {
    setValidationError(null)
    setCurrentStep(3)
  }

  const handleSaveSubmit = async () => {
    setValidationError(null)

    try {
      await updateGroupMutation.mutateAsync({
        id: group.id,
        input: {
          ...formData,
          status,
        },
      })
      navigate('/groups', { replace: true })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update group.'
      setValidationError(msg)
    }
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb Header */}
      <div>
        <Link
          to="/groups"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to User Groups
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Edit Group: {group.name}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Modify cohort name, member user assignments, and inherited role templates.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusToggle
              checked={status === 'active'}
              onChange={(checked) => setStatus(checked ? 'active' : 'inactive')}
              label={status === 'active' ? 'Group Active' : 'Group Inactive'}
            />
          </div>
        </div>
      </div>

      {/* Stepper */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
        <WizardStepper
          steps={WIZARD_STEPS}
          currentStep={currentStep}
          onStepClick={(step) => {
            if (step < currentStep) {
              setCurrentStep(step)
            }
          }}
        />
      </div>

      {/* Validation Error */}
      {validationError && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* STEP 1: EDIT GROUP NAME */}
      {currentStep === 1 && (
        <form onSubmit={handleStep1Next} className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Group Information</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Update the operational group title and description.
              </p>
            </div>

            <div className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Group Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/groups')}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold bg-[#0F56B3] hover:bg-[#0D4B9D] text-white rounded-lg shadow-sm transition-all cursor-pointer"
            >
              Next: Manage Users
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: MANAGE USERS */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Manage Group Members</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Assign or remove staff members for {formData.name}.
                </p>
              </div>

              <span className="text-xs font-semibold text-[#0F56B3] bg-blue-50 px-2.5 py-1 rounded-md">
                {formData.userIds.length} Users Assigned
              </span>
            </div>

            <div className="p-3 bg-slate-50/70 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter users by name, department, role..."
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] text-slate-800"
                />
              </div>

              <button
                type="button"
                onClick={handleToggleAllVisibleUsers}
                className="text-xs font-semibold text-[#0F56B3] hover:underline self-start sm:self-auto cursor-pointer"
              >
                {filteredUsers.length > 0 &&
                filteredUsers.every((u) => formData.userIds.includes(u.id))
                  ? 'Deselect All Visible'
                  : 'Select All Visible'}
              </button>
            </div>

            <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
              {filteredUsers.map((user) => {
                const isSelected = formData.userIds.includes(user.id)
                return (
                  <div
                    key={user.id}
                    onClick={() => handleToggleUser(user.id)}
                    className={`p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50/30' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleUser(user.id)}
                        className="rounded text-[#0F56B3] focus:ring-[#0F56B3] cursor-pointer"
                      />
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-[#0F56B3] flex items-center justify-center text-xs font-bold shrink-0">
                        {user.name[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-900 block truncate">
                          {user.name}
                        </span>
                        <p className="text-[11px] text-slate-500 truncate">
                          {user.department || 'Unassigned'} • Role: {user.assignedRoleName || 'Default'} • {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F56B3] bg-blue-50 px-2 py-0.5 rounded">
                          <Check className="w-3 h-3" />
                          Assigned
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Back: Group Name
            </button>
            <button
              type="button"
              onClick={handleStep2Next}
              className="px-5 py-2 text-xs font-semibold bg-[#0F56B3] hover:bg-[#0D4B9D] text-white rounded-lg shadow-sm transition-all cursor-pointer"
            >
              Next: Attach Roles
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: ATTACH ROLES */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">Attach Roles to Group</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select role templates for this group. <strong>Members of this group inherit the selected roles.</strong>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {roles.map((role) => {
                const isSelected = formData.roleIds.includes(role.id)
                return (
                  <SelectableCard
                    key={role.id}
                    title={role.name}
                    description={`${role.type} staff • ${role.permissions.length} default capabilities`}
                    selected={isSelected}
                    onSelect={() => handleToggleRole(role.id)}
                    badge={role.type}
                    icon={<ShieldCheck className="w-4 h-4 text-[#0F56B3]" />}
                  />
                )
              })}
            </div>

            {/* Derived Inherited Capabilities Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Inherited Group Capabilities
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Calculated dynamically from the {selectedRoles.length} selected role template(s).
                  </p>
                </div>
                <span className="text-xs font-bold text-[#0F56B3] bg-blue-50 px-2.5 py-1 rounded-md self-start sm:self-auto">
                  {inheritedPermissions.length} Permissions Inherited from {selectedRoles.length} Roles
                </span>
              </div>

              {selectedRoles.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Select at least one role above to attach capabilities to this group.
                </p>
              ) : (
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-700 block">
                    Roles attached: {selectedRoles.map((r) => r.name).join(', ')}
                  </span>
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pt-1">
                    {inheritedPermissions.map((permKey) => (
                      <span
                        key={permKey}
                        className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-white border border-slate-200 text-slate-700"
                      >
                        {permKey}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Final Configuration Review Box */}
            <div className="border border-slate-200 rounded-xl p-4 bg-white grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-[11px] text-slate-400 font-semibold block">GROUP NAME</span>
                <span className="font-bold text-slate-900 mt-0.5 block">{formData.name}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 font-semibold block">ASSIGNED MEMBERS</span>
                <span className="font-bold text-slate-900 mt-0.5 block flex items-center gap-1">
                  <UsersRound className="w-3.5 h-3.5 text-slate-500" />
                  {formData.userIds.length} Users
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 font-semibold block">ATTACHED ROLES</span>
                <span className="font-bold text-slate-900 mt-0.5 block flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                  {formData.roleIds.length} Roles
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Back: Manage Users
            </button>
            <button
              type="button"
              onClick={handleSaveSubmit}
              disabled={updateGroupMutation.isPending}
              className="px-5 py-2 text-xs font-semibold bg-[#0F56B3] hover:bg-[#0D4B9D] text-white rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {updateGroupMutation.isPending ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * EditGroupPage: Container resolving group, users, and roles queries.
 */
export const EditGroupPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()

  const { data: group, isLoading: isGroupLoading, isError: isGroupError } = useGroup(id)
  const { data: roles = [], isLoading: isRolesLoading } = useRoles()
  const { data: users = [], isLoading: isUsersLoading } = useUsers()

  if (isGroupLoading || isRolesLoading || isUsersLoading) {
    return (
      <div className="flex-1 bg-slate-50 min-h-full p-6 flex items-center justify-center">
        <div className="text-xs text-slate-500 font-medium">Loading group details...</div>
      </div>
    )
  }

  if (isGroupError || !group) {
    return (
      <div className="flex-1 bg-slate-50 min-h-full p-6 flex items-center justify-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-md w-full text-center space-y-4 shadow-xs">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">Group Not Found</h2>
          <p className="text-xs text-slate-500">
            The operational group with ID &ldquo;{id}&rdquo; could not be found.
          </p>
          <Link
            to="/groups"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F56B3] text-white text-xs font-semibold rounded-lg hover:bg-[#0D4B9D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to User Groups
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 bg-slate-50 min-h-full p-4 lg:p-6">
      <GroupEditForm key={group.id} group={group} roles={roles} users={users} />
    </div>
  )
}
