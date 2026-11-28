import React, { useState, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, ShieldCheck, UsersRound } from 'lucide-react'
import { WizardStepper, type WizardStepItem } from '@/components/shared/WizardStepper'
import { SelectableCard } from '@/components/shared/SelectableCard'
import { StatusToggle } from '@/components/shared/StatusToggle'
import { PermissionMatrixTable } from '@/features/permissions/components/PermissionMatrixTable'
import {
  buildModulePermissionRows,
  DEFAULT_PERMISSION_CATALOG_DEFINITIONS,
  FIGMA_PERMISSION_MODULES,
} from '@/features/permissions/data/mockPermissionCatalog'
import { useRoles } from '@/features/roles/hooks/useRoles'
import { useGroups } from '@/features/groups/hooks/useGroups'
import { useUser, useUpdateUser } from '../hooks/useUsers'
import { AVAILABLE_DEPARTMENTS, AVAILABLE_USER_GROUPS } from '../services/mockUsersStore'
import type { DashboardUser, CreateUserFormState } from '../types/users.types'
import type { RoleDefinition } from '@/features/roles/types/roles.types'

const WIZARD_STEPS: WizardStepItem[] = [
  { id: 1, label: 'Edit User Details' },
  { id: 2, label: 'Modify Permissions' },
  { id: 3, label: 'Review & Save' },
]

interface UserEditFormProps {
  user: DashboardUser
  roles: RoleDefinition[]
}

const UserEditForm: React.FC<UserEditFormProps> = ({ user, roles }) => {
  const navigate = useNavigate()
  const updateUserMutation = useUpdateUser()
  const { data: groups = [] } = useGroups()

  const [currentStep, setCurrentStep] = useState<number>(1)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [status, setStatus] = useState<'active' | 'inactive'>(() => user.status)

  const [formData, setFormData] = useState<CreateUserFormState>(() => ({
    firstName: user.firstName || user.name.split(' ')[0] || '',
    lastName: user.lastName || user.name.split(' ').slice(1).join(' ') || '',
    gender: user.gender || 'Male',
    dateOfBirth: user.dateOfBirth || '',
    contact: user.contact || '',
    email: user.email || '',
    username: user.username || '',
    department: user.department || 'Front Desk',
    assignedRoleId: user.assignedRoleId || '',
    assignedRoleName: user.assignedRoleName || '',
    groupIds: user.groupIds || [],
    groupNames: user.groupNames || [],
    permissions: user.permissions || [],
  }))

  const groupOptions = useMemo(() => {
    if (groups && groups.length > 0) {
      return groups.map((g) => ({
        id: g.id,
        name: g.name,
        description: g.description,
        memberCount: g.membersCount,
      }))
    }
    return AVAILABLE_USER_GROUPS
  }, [groups])

  const moduleRows = useMemo(
    () => buildModulePermissionRows(DEFAULT_PERMISSION_CATALOG_DEFINITIONS, FIGMA_PERMISSION_MODULES),
    []
  )

  const handleSelectRole = (roleId: string | number) => {
    const role = roles.find((r) => String(r.id) === String(roleId))
    if (!role) return

    setFormData((prev) => ({
      ...prev,
      assignedRoleId: role.id,
      assignedRoleName: role.name,
      permissions: [...role.permissions],
    }))
  }

  const handleToggleGroup = (groupId: string | number) => {
    setFormData((prev) => {
      const exists = prev.groupIds.includes(groupId)
      const newGroupIds = exists
        ? prev.groupIds.filter((i) => i !== groupId)
        : [...prev.groupIds, groupId]

      const newGroupNames = newGroupIds
        .map((i) => groupOptions.find((g) => String(g.id) === String(i))?.name)
        .filter((n): n is string => Boolean(n))

      return {
        ...prev,
        groupIds: newGroupIds,
        groupNames: newGroupNames,
      }
    })
  }

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError(null)

    if (!formData.firstName.trim()) {
      setValidationError('First name is required.')
      return
    }
    if (!formData.lastName.trim()) {
      setValidationError('Last name is required.')
      return
    }
    if (!formData.email.trim()) {
      setValidationError('Email is required.')
      return
    }
    if (!formData.contact.trim()) {
      setValidationError('Contact number is required.')
      return
    }

    setCurrentStep(2)
  }

  const handleStep2Next = () => {
    setValidationError(null)
    if (!formData.assignedRoleId) {
      setValidationError('Please select a role for this user.')
      return
    }
    setCurrentStep(3)
  }

  const handleSaveSubmit = async () => {
    setValidationError(null)

    try {
      await updateUserMutation.mutateAsync({
        id: user.id,
        input: {
          ...formData,
          status,
        },
      })
      navigate('/users', { replace: true })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update user.'
      setValidationError(msg)
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div>
        <Link
          to="/users"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to User Management
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Edit User: {user.name}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Update profile credentials, assigned operational groups, and facility permissions.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusToggle
              checked={status === 'active'}
              onChange={(checked) => setStatus(checked ? 'active' : 'inactive')}
              label={status === 'active' ? 'Account Active' : 'Account Inactive'}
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

      {/* STEP 1: EDIT USER DETAILS */}
      {currentStep === 1 && (
        <form onSubmit={handleStep1Next} className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Personal & Account Information</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Update core personal information and account classification.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  First Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Last Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] text-slate-800"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile / Contact <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] text-slate-800"
                >
                  {AVAILABLE_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/users')}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold bg-[#0F56B3] hover:bg-[#0D4B9D] text-white rounded-lg shadow-sm transition-all cursor-pointer"
            >
              Next: Modify Permissions
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: MODIFY PERMISSIONS */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">1. Assigned Role</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Switch or reassign the base role template for this user.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {roles.map((r) => (
                <SelectableCard
                  key={r.id}
                  title={r.name}
                  description={`${r.type} staff • ${r.permissions.length} default capabilities`}
                  selected={String(formData.assignedRoleId) === String(r.id)}
                  onSelect={() => handleSelectRole(r.id)}
                  badge={r.type}
                  icon={<ShieldCheck className="w-4 h-4 text-[#0F56B3]" />}
                />
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">2. Operational Groups</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Assign or remove operational group memberships.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {groupOptions.map((g) => {
                const isSelected = formData.groupIds.includes(g.id)
                return (
                  <div
                    key={g.id}
                    onClick={() => handleToggleGroup(g.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'border-[#0F56B3] bg-blue-50/40 ring-1 ring-[#0F56B3]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleGroup(g.id)}
                      className="mt-0.5 rounded text-[#0F56B3] focus:ring-[#0F56B3] cursor-pointer"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{g.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                          <UsersRound className="w-3 h-3" />
                          {g.memberCount} members
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                        {g.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200/80 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  3. Effective Permissions for {formData.assignedRoleName || 'User'}
                </h3>
                <p className="text-xs text-slate-500">
                  Preview of effective access privileges derived from the assigned role.
                </p>
              </div>
              <span className="text-xs font-semibold text-[#0F56B3] bg-blue-50 px-2.5 py-1 rounded-md">
                {formData.permissions.length} Privileges Granted
              </span>
            </div>

            <PermissionMatrixTable
              rows={moduleRows}
              selectedPermissionKeys={formData.permissions}
              onSelectionChange={(keys) => {
                setFormData((prev) => ({
                  ...prev,
                  permissions: keys,
                }))
              }}
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Back: User Details
            </button>
            <button
              type="button"
              onClick={handleStep2Next}
              className="px-5 py-2 text-xs font-semibold bg-[#0F56B3] hover:bg-[#0D4B9D] text-white rounded-lg shadow-sm transition-all cursor-pointer"
            >
              Next: Review & Save
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: REVIEW & SAVE */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">Review Updated Details</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Verify the updated information before committing changes.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 border-t border-b border-slate-100 py-4">
              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Full Name
                </span>
                <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                  {formData.firstName} {formData.lastName}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Email
                </span>
                <span className="text-xs font-bold text-slate-800 mt-0.5 block truncate">
                  {formData.email}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Mobile (Contact)
                </span>
                <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                  {formData.contact}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Department
                </span>
                <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                  {formData.department || 'Unassigned'}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Role
                </span>
                <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                  {formData.assignedRoleName || 'Custom'} ({formData.permissions.length} capabilities)
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Groups
                </span>
                <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                  {formData.groupNames && formData.groupNames.length > 0
                    ? formData.groupNames.join(', ')
                    : 'None'}
                </span>
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-slate-800 block mb-2">
                Accessible Modules ({formData.permissions.length} permissions granted)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {FIGMA_PERMISSION_MODULES.filter((m) =>
                  formData.permissions.some((p) => {
                    const def = DEFAULT_PERMISSION_CATALOG_DEFINITIONS.find((item) => item.key === p)
                    return def?.module === m.key
                  })
                ).map((m) => (
                  <span
                    key={m.key}
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-medium bg-blue-50 text-[#0F56B3]"
                  >
                    {m.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Back: Modify Permissions
            </button>
            <button
              type="button"
              onClick={handleSaveSubmit}
              disabled={updateUserMutation.isPending}
              className="px-5 py-2 text-xs font-semibold bg-[#0F56B3] hover:bg-[#0D4B9D] text-white rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {updateUserMutation.isPending ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * EditUserPage: Container resolving user and roles queries.
 */
export const EditUserPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()

  const { data: user, isLoading: isUserLoading, isError: isUserError } = useUser(id)
  const { data: roles = [], isLoading: isRolesLoading } = useRoles()

  if (isUserLoading || isRolesLoading) {
    return (
      <div className="flex-1 bg-slate-50 min-h-full p-6 flex items-center justify-center">
        <div className="text-xs text-slate-500 font-medium">Loading user profile...</div>
      </div>
    )
  }

  if (isUserError || !user) {
    return (
      <div className="flex-1 bg-slate-50 min-h-full p-6 flex items-center justify-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-md w-full text-center space-y-4 shadow-xs">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">User Not Found</h2>
          <p className="text-xs text-slate-500">
            The user profile with ID &ldquo;{id}&rdquo; could not be located in the facility directory.
          </p>
          <Link
            to="/users"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F56B3] text-white text-xs font-semibold rounded-lg hover:bg-[#0D4B9D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Users Directory
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 bg-slate-50 min-h-full p-4 lg:p-6">
      <UserEditForm key={user.id} user={user} roles={roles} />
    </div>
  )
}
