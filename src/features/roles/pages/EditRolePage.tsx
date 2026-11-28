import React, { useState, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { AlertCircle, ShieldCheck, RefreshCw } from 'lucide-react'
import { WizardStepper, type WizardStepItem } from '@/components/shared/WizardStepper'
import { SelectableCard } from '@/components/shared/SelectableCard'
import { PermissionMatrixTable } from '@/features/permissions/components/PermissionMatrixTable'
import {
  buildModulePermissionRows,
  DEFAULT_PERMISSION_CATALOG_DEFINITIONS,
  FIGMA_PERMISSION_MODULES,
} from '@/features/permissions/data/mockPermissionCatalog'
import { useRole, useUpdateRole } from '../hooks/useRoles'
import type { RoleStaffType, RoleDefinition, CreateRoleFormState } from '../types/roles.types'

const WIZARD_STEPS: WizardStepItem[] = [
  { id: 1, label: 'Trusted entity type' },
  { id: 2, label: 'Add permissions' },
  { id: 3, label: 'Name, review & Save' },
]

interface EntityOption {
  type: RoleStaffType
  title: string
  description: string
}

const ENTITY_OPTIONS: EntityOption[] = [
  {
    type: 'Clinical',
    title: 'Clinical staff',
    description: 'Doctors, nurses, lab technicians - Patient care staff',
  },
  {
    type: 'Administrative',
    title: 'Administrative staff',
    description: 'Reception, billing and back - office staff',
  },
  {
    type: 'Custom',
    title: 'Custom staff',
    description: 'Any other staff with special access needs',
  },
]

interface RoleEditFormProps {
  role: RoleDefinition
}

const RoleEditForm: React.FC<RoleEditFormProps> = ({ role }) => {
  const navigate = useNavigate()
  const updateRoleMutation = useUpdateRole()

  const [currentStep, setCurrentStep] = useState<number>(1)
  const [formData, setFormData] = useState<CreateRoleFormState>(() => ({
    name: role.name,
    type: role.type,
    description: role.description || '',
    permissions: [...role.permissions],
  }))
  const [validationError, setValidationError] = useState<string | null>(null)

  // Module permission rows derived from canonical catalog
  const moduleRows = useMemo(
    () => buildModulePermissionRows(DEFAULT_PERMISSION_CATALOG_DEFINITIONS, FIGMA_PERMISSION_MODULES),
    []
  )

  // Active module count
  const activeModuleCount = useMemo(() => {
    const activeModuleKeys = new Set<string>()
    for (const permKey of formData.permissions) {
      const def = DEFAULT_PERMISSION_CATALOG_DEFINITIONS.find((p) => p.key === permKey)
      if (def) {
        activeModuleKeys.add(def.module)
      }
    }
    return activeModuleKeys.size
  }, [formData.permissions])

  const activeModuleLabels = useMemo(() => {
    const labels: string[] = []
    for (const mod of FIGMA_PERMISSION_MODULES) {
      const hasPerm = formData.permissions.some((k) => {
        const def = DEFAULT_PERMISSION_CATALOG_DEFINITIONS.find((p) => p.key === k)
        return def?.module === mod.key
      })
      if (hasPerm) labels.push(mod.label)
    }
    return labels
  }, [formData.permissions])

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError(null)

    const trimmedName = formData.name.trim()
    if (!trimmedName) {
      setValidationError('Please enter a role name.')
      return
    }

    try {
      await updateRoleMutation.mutateAsync({
        id: role.id,
        input: {
          ...formData,
          name: trimmedName,
        },
      })
      navigate('/roles', { replace: true })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update role.'
      setValidationError(message)
    }
  }

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <div className="pt-1 pb-2">
        <WizardStepper
          steps={WIZARD_STEPS}
          currentStep={currentStep}
          onStepClick={(step) => setCurrentStep(step)}
          isStepClickable={true}
        />
      </div>

      {validationError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Step 1: Entity Type */}
      {currentStep === 1 && (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Roles</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Define sets of permissions that can be assigned to staff
            </p>
          </div>

          <div className="space-y-3 max-w-3xl">
            {ENTITY_OPTIONS.map((opt) => (
              <SelectableCard
                key={opt.type}
                selected={formData.type === opt.type}
                onSelect={() => setFormData({ ...formData, type: opt.type })}
                title={opt.title}
                description={opt.description}
                variant="radio"
              />
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/roles')}
              className="rounded-xl border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="rounded-xl bg-[#0F56B3] px-6 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0E4FA4] cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Permission Matrix */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Add Permission</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose what this role can do in each module.
              </p>
            </div>

            <PermissionMatrixTable
              rows={moduleRows}
              selectedPermissionKeys={formData.permissions}
              onSelectionChange={(newKeys) =>
                setFormData({ ...formData, permissions: newKeys })
              }
            />

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="rounded-xl border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="rounded-xl bg-[#0F56B3] px-6 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0E4FA4] cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Review & Save */}
      {currentStep === 3 && (
        <form onSubmit={handleFinalSubmit} className="space-y-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Name, review &amp; Save
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review and save role updates for {role.name}.
              </p>
            </div>

            <div className="space-y-1.5 max-w-lg">
              <label htmlFor="editRoleName" className="text-xs font-bold text-slate-800">
                Role Name <span className="text-red-500">*</span>
              </label>
              <input
                id="editRoleName"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20"
              />
            </div>

            <div className="space-y-1.5 max-w-lg">
              <label htmlFor="editRoleDesc" className="text-xs font-bold text-slate-800">
                Description (Optional)
              </label>
              <textarea
                id="editRoleDesc"
                rows={2}
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20 resize-none"
              />
            </div>

            {/* Review Summary */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 max-w-xl space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 border-b border-slate-200/60 pb-3">
                <ShieldCheck className="h-4 w-4 text-[#0F56B3]" />
                <span>Updated Configuration Review</span>
              </div>

              <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Role Name:</span>
                  <span className="font-bold text-slate-800">
                    {formData.name.trim() || '—'}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[11px]">Entity Type:</span>
                  <span className="font-semibold text-slate-700">
                    {formData.type} staff
                  </span>
                </div>

                <div className="col-span-2">
                  <span className="text-slate-400 block text-[11px]">Granted Permissions:</span>
                  <span className="font-bold text-slate-800">
                    {formData.permissions.length} Selected across {activeModuleCount} modules
                  </span>
                </div>
              </div>

              {activeModuleLabels.length > 0 && (
                <div className="pt-2 border-t border-slate-200/60">
                  <span className="text-[11px] text-slate-400 block mb-1.5">
                    Covered Healthcare Modules:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeModuleLabels.map((label) => (
                      <span
                        key={label}
                        className="rounded-md border border-blue-200/80 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#0F56B3]"
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="rounded-xl border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={updateRoleMutation.isPending}
                className="rounded-xl bg-[#0F56B3] px-6 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0E4FA4] disabled:opacity-50 cursor-pointer"
              >
                {updateRoleMutation.isPending ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}

/**
 * EditRolePage: Edit existing Role template using the 3-step wizard.
 */
export const EditRolePage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { data: role, isLoading, isError, refetch } = useRole(id)

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-8">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#0F56B3]/25 border-t-[#0F56B3] mb-3" />
        <p className="text-xs text-slate-500 font-semibold">Loading role configuration...</p>
      </div>
    )
  }

  if (isError || !role) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-4">
          <AlertCircle className="h-8 w-8 text-red-500 mx-auto" />
          <h2 className="text-base font-bold text-slate-800">Role Not Found</h2>
          <p className="text-xs text-slate-500">
            The requested role configuration does not exist or has been removed.
          </p>
          <div className="flex gap-2 justify-center">
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F56B3] px-4 py-2 text-xs font-semibold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
            <Link
              to="/roles"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Roles
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 space-y-6 antialiased">
      {/* Breadcrumbs */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/roles" className="hover:text-[#0F56B3] hover:underline">
            Master settings
          </Link>
          <span>&gt;</span>
          <Link to="/roles" className="hover:text-[#0F56B3] hover:underline">
            Roles
          </Link>
          <span>&gt;</span>
          <span className="font-semibold text-slate-800">Edit {role.name}</span>
        </div>
      </div>

      <RoleEditForm key={String(role.id)} role={role} />
    </div>
  )
}
