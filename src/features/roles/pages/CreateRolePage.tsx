import React, { useState, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AlertCircle, ShieldCheck } from 'lucide-react'
import { WizardStepper, type WizardStepItem } from '@/components/shared/WizardStepper'
import { SelectableCard } from '@/components/shared/SelectableCard'
import { PermissionMatrixTable } from '@/features/permissions/components/PermissionMatrixTable'
import {
  buildModulePermissionRows,
  DEFAULT_PERMISSION_CATALOG_DEFINITIONS,
  FIGMA_PERMISSION_MODULES,
} from '@/features/permissions/data/mockPermissionCatalog'
import { useCreateRole } from '../hooks/useRoles'
import type { RoleStaffType, CreateRoleFormState } from '../types/roles.types'

const WIZARD_STEPS: WizardStepItem[] = [
  { id: 1, label: 'Trusted entity type' },
  { id: 2, label: 'Add permissions' },
  { id: 3, label: 'Name, review & Create' },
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

/**
 * CreateRolePage: 3-Step Wizard for Role Creation matching Figma.
 *
 * Steps:
 * 1. Trusted entity type: SelectableCard options for Clinical, Administrative, Custom
 * 2. Add Permission: 12-module × 4-CRUD PermissionMatrixTable with ALL macro
 * 3. Name, review & Create: Role name input, summary card, and submission
 */
export const CreateRolePage: React.FC = () => {
  const navigate = useNavigate()
  const createRoleMutation = useCreateRole()

  const [currentStep, setCurrentStep] = useState<number>(1)

  // Wizard Form State
  const [formData, setFormData] = useState<CreateRoleFormState>({
    name: '',
    type: 'Clinical',
    description: '',
    permissions: [],
  })

  const [validationError, setValidationError] = useState<string | null>(null)

  // Module permission rows derived from canonical catalog
  const moduleRows = useMemo(
    () => buildModulePermissionRows(DEFAULT_PERMISSION_CATALOG_DEFINITIONS, FIGMA_PERMISSION_MODULES),
    []
  )

  // Count distinct modules with at least 1 granted permission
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

  // Get labels of modules with permissions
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

  // Step 1: Proceed to Step 2
  const handleStep1Next = () => {
    setValidationError(null)
    setCurrentStep(2)
  }

  // Step 2: Proceed to Step 3
  const handleStep2Next = () => {
    setValidationError(null)
    setCurrentStep(3)
  }

  // Step 3: Final validation & submit
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError(null)

    const trimmedName = formData.name.trim()
    if (!trimmedName) {
      setValidationError('Please enter a role name.')
      return
    }

    try {
      await createRoleMutation.mutateAsync({
        ...formData,
        name: trimmedName,
      })
      navigate('/roles', { replace: true })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create role.'
      setValidationError(message)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 space-y-6 antialiased">
      {/* 1. Breadcrumbs */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/roles" className="hover:text-[#0F56B3] hover:underline">
            Master settings
          </Link>
          <span>&gt;</span>
          <span className="font-semibold text-slate-800">Create role</span>
        </div>
      </div>

      {/* 2. Wizard Stepper Tracker */}
      <div className="pt-1 pb-2">
        <WizardStepper
          steps={WIZARD_STEPS}
          currentStep={currentStep}
          onStepClick={(step) => {
            if (step < currentStep) setCurrentStep(step)
          }}
          isStepClickable={true}
        />
      </div>

      {/* 3. Validation Feedback Alert */}
      {validationError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* 4. Wizard Step Containers */}

      {/* STEP 1: Trusted Entity Type */}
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

          {/* Actions */}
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
              onClick={handleStep1Next}
              className="rounded-xl bg-[#0F56B3] px-6 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0E4FA4] cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Add Permission Matrix */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Add Permission</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose what this, role can do in each module.
              </p>
            </div>

            <PermissionMatrixTable
              rows={moduleRows}
              selectedPermissionKeys={formData.permissions}
              onSelectionChange={(newKeys) =>
                setFormData({ ...formData, permissions: newKeys })
              }
            />

            {/* Actions */}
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
                onClick={handleStep2Next}
                className="rounded-xl bg-[#0F56B3] px-6 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0E4FA4] cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Name, Review & Create */}
      {currentStep === 3 && (
        <form onSubmit={handleFinalSubmit} className="space-y-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Name, review &amp; Create
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Provide a name for this role and review granted capabilities.
              </p>
            </div>

            {/* Role Name Input */}
            <div className="space-y-1.5 max-w-lg">
              <label htmlFor="roleName" className="text-xs font-bold text-slate-800">
                Role Name <span className="text-red-500">*</span>
              </label>
              <input
                id="roleName"
                type="text"
                placeholder="e.g. Pharmacist, Billing Specialist"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20"
              />
            </div>

            {/* Role Description Input */}
            <div className="space-y-1.5 max-w-lg">
              <label htmlFor="roleDesc" className="text-xs font-bold text-slate-800">
                Description (Optional)
              </label>
              <textarea
                id="roleDesc"
                rows={2}
                placeholder="Describe role privileges and assigned workflows..."
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20 resize-none"
              />
            </div>

            {/* Review Summary Card */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 max-w-xl space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 border-b border-slate-200/60 pb-3">
                <ShieldCheck className="h-4 w-4 text-[#0F56B3]" />
                <span>Configuration Review</span>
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

              {/* Active Modules Tag Breakdown */}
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
                disabled={createRoleMutation.isPending}
                className="rounded-xl bg-[#0F56B3] px-6 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0E4FA4] disabled:opacity-50 cursor-pointer"
              >
                {createRoleMutation.isPending ? 'Creating Role...' : 'Create Role'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
