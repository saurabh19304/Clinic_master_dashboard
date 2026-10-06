import React, { useState, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AlertCircle, ShieldCheck, ArrowLeft, UsersRound } from 'lucide-react'
import { WizardStepper, type WizardStepItem } from '@/components/shared/WizardStepper'
import { SelectableCard } from '@/components/shared/SelectableCard'
import { PermissionMatrixTable } from '@/features/permissions/components/PermissionMatrixTable'
import {
  buildModulePermissionRows,
  DEFAULT_PERMISSION_CATALOG_DEFINITIONS,
  FIGMA_PERMISSION_MODULES,
} from '@/features/permissions/data/mockPermissionCatalog'
import { useRoles } from '@/features/roles/hooks/useRoles'
import { useGroups } from '@/features/groups/hooks/useGroups'
import { useCreateUser } from '../hooks/useUsers'
import { AVAILABLE_DEPARTMENTS, AVAILABLE_USER_GROUPS } from '../services/mockUsersStore'
import type { CreateUserFormState } from '../types/users.types'

const WIZARD_STEPS: WizardStepItem[] = [
  { id: 1, label: 'Specify User Details' },
  { id: 2, label: 'Set Permissions' },
  { id: 3, label: 'Review & Create' },
]

/**
 * CreateUserPage: 3-Step Wizard for User Provisioning matching Figma flow.
 *
 * Steps:
 * 1. Specify User Details: First/Last name, gender, DOB, contact, email, username, password, confirm password, department.
 * 2. Set Permissions: Role selection (SelectableCard), optional group selection, and PermissionMatrixTable preview/customization.
 * 3. Review & Create: Clean Figma review summary card and account creation dispatch.
 */
export const CreateUserPage: React.FC = () => {
  const navigate = useNavigate()
  const createUserMutation = useCreateUser()
  const { data: roles = [], isLoading: isRolesLoading } = useRoles()
  const { data: groups = [] } = useGroups()

  const [currentStep, setCurrentStep] = useState<number>(1)
  const [validationError, setValidationError] = useState<string | null>(null)

  const [formData, setFormData] = useState<CreateUserFormState>({
    firstName: '',
    lastName: '',
    gender: 'Male',
    dateOfBirth: '',
    contact: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    department: 'Front Desk',
    assignedRoleId: '',
    assignedRoleName: '',
    groupIds: [],
    groupNames: [],
    permissions: [],
  })

  // Dynamic group options with fallback to seed catalog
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

  // Build matrix rows from canonical catalog
  const moduleRows = useMemo(
    () => buildModulePermissionRows(DEFAULT_PERMISSION_CATALOG_DEFINITIONS, FIGMA_PERMISSION_MODULES),
    []
  )

  // Handle Role Selection in Step 2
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

  // Handle Group Toggle in Step 2
  const handleToggleGroup = (groupId: string | number) => {
    setFormData((prev) => {
      const exists = prev.groupIds.includes(groupId)
      const newGroupIds = exists
        ? prev.groupIds.filter((id) => id !== groupId)
        : [...prev.groupIds, groupId]

      const newGroupNames = newGroupIds
        .map((id) => groupOptions.find((g) => String(g.id) === String(id))?.name)
        .filter((n): n is string => Boolean(n))

      return {
        ...prev,
        groupIds: newGroupIds,
        groupNames: newGroupNames,
      }
    })
  }

  // Step 1 Validation & Proceed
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
    if (!formData.email.includes('@') || !formData.email.includes('.')) {
      setValidationError('Please enter a valid email address.')
      return
    }
    if (!formData.contact.trim()) {
      setValidationError('Contact number is required.')
      return
    }
    if (!formData.username.trim()) {
      setValidationError('Username is required.')
      return
    }
    if (formData.password && formData.password !== formData.confirmPassword) {
      setValidationError('Passwords do not match.')
      return
    }

    if (!formData.assignedRoleId && roles.length > 0) {
      const defaultRole = roles[0]
      setFormData((prev) => ({
        ...prev,
        assignedRoleId: defaultRole.id,
        assignedRoleName: defaultRole.name,
        permissions: [...defaultRole.permissions],
      }))
    }

    setCurrentStep(2)
  }

  // Step 2 Validation & Proceed
  const handleStep2Next = () => {
    setValidationError(null)

    if (!formData.assignedRoleId) {
      setValidationError('Please select a role for this user.')
      return
    }

    setCurrentStep(3)
  }

  // Step 3 Submission
  const handleCreateSubmit = async () => {
    setValidationError(null)

    try {
      await createUserMutation.mutateAsync(formData)
      navigate('/users', { replace: true })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create user.'
      setValidationError(msg)
    }
  }

  return (
    <div className="flex-1 bg-slate-50 min-h-full p-4 lg:p-6 space-y-6">
      {/* Breadcrumb Header */}
      <div>
        <Link
          to="/users"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to User Management
        </Link>
        <div className="mt-2">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create User</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Provision a new healthcare staff account and configure role and group permissions.
          </p>
        </div>
      </div>

      {/* Wizard Stepper */}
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

      {/* Validation Error Alert */}
      {validationError && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* STEP 1: SPECIFY USER DETAILS */}
      {currentStep === 1 && (
        <form onSubmit={handleStep1Next} className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Personal & Account Information</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter the primary contact and login credentials for this staff member.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* First Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  First Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. John"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                  required
                />
              </div>

              {/* Last Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Last Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Doe"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                  required
                />
              </div>

              {/* Gender */}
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

              {/* Date of Birth */}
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

              {/* Contact */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile / Contact <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  placeholder="user@hospital.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                  required
                />
              </div>

              {/* Department */}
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

              {/* Username */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Username <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="jdoe"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                  required
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Temporary Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-[#0F56B3] focus:bg-white text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Step 1 Actions */}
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
              Next: Set Permissions
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: SET PERMISSIONS & GROUPS */}
      {currentStep === 2 && (
        <div className="space-y-6">
          {/* Role Selection Section */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">1. Assign Primary Role</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select the baseline authorization template for this user.
              </p>
            </div>

            {isRolesLoading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading available roles...</div>
            ) : (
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
            )}
          </div>

          {/* Group Selection Section */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">2. Operational Groups (Optional)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Assign user to operational teams. Group members share team-level responsibilities.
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

          {/* Effective Permissions Preview */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200/80 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  3. Effective Permissions for {formData.assignedRoleName || 'Selected Role'}
                </h3>
                <p className="text-xs text-slate-500">
                  Preview of effective access privileges derived from the selected primary role.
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

          {/* Step 2 Actions */}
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
              Next: Review & Create
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: REVIEW & CREATE */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">Review User Details</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Verify profile information, assigned role, and group access before creating this account.
              </p>
            </div>

            {/* Profile Overview Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#0F56B3]/10 text-[#0F56B3] flex items-center justify-center font-bold text-lg shrink-0">
                {formData.firstName[0]?.toUpperCase()}
                {formData.lastName[0]?.toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {formData.firstName} {formData.lastName}
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                    Active
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  @{formData.username} • {formData.email} • {formData.contact}
                </p>
              </div>
            </div>

            {/* Summary Grid matching Figma Review Fields */}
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
                  Assigned Role
                </span>
                <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                  {formData.assignedRoleName || 'Custom'} ({formData.permissions.length} capabilities)
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Assigned Groups
                </span>
                <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                  {formData.groupNames && formData.groupNames.length > 0
                    ? formData.groupNames.join(', ')
                    : 'None'}
                </span>
              </div>
            </div>

            {/* Granted Modules Chips */}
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

          {/* Step 3 Actions */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Back: Set Permissions
            </button>
            <button
              type="button"
              onClick={handleCreateSubmit}
              disabled={createUserMutation.isPending}
              className="px-5 py-2 text-xs font-semibold bg-[#0F56B3] hover:bg-[#0D4B9D] text-white rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {createUserMutation.isPending ? 'Creating User...' : 'Confirm & Create User'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
