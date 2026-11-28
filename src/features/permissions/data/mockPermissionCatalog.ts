import type {
  PermissionDefinition,
  ModuleMetadata,
  PermissionCatalog,
  ModulePermissionRow,
  MatrixAction,
} from '../types/permissionCatalog.types'

/**
 * Canonical 12 Healthcare Modules from the Master Dashboard Figma specification.
 */
export const FIGMA_PERMISSION_MODULES: ModuleMetadata[] = [
  { key: 'ipd_admission', label: 'IPD Admission', description: 'Inpatient admissions, check-ins and registrations' },
  { key: 'billing', label: 'Billing', description: 'Invoicing, receipts, estimates and tariff policies' },
  { key: 'allotted_beds', label: 'Allotted Beds', description: 'Bed assignments and patient allocations' },
  { key: 'bed_management', label: 'Bed Management', description: 'Ward layouts, bed availability and sanitization status' },
  { key: 'treatment_plan', label: 'Treatment Plan', description: 'Care pathways, clinical notes and therapeutic orders' },
  { key: 'doctor_ipd_desk', label: 'Doctor IPD Desk', description: 'Inpatient rounds, medical orders and doctor evaluations' },
  { key: 'ot_schedule', label: 'OT Schedule', description: 'Operation theatre bookings, surgeries and anesthesia allocation' },
  { key: 'nursing_station', label: 'Nursing Station', description: 'Vitals tracking, medication administration and nurse notes' },
  { key: 'reporting', label: 'Reporting', description: 'Operational, clinical and financial analytics reports' },
  { key: 'laboratory', label: 'Laboratory', description: 'Lab sample collection, diagnostic investigations and test results' },
  { key: 'discharge_summary', label: 'Discharge Summary', description: 'Patient checkout summaries, discharge instructions and gate passes' },
  { key: 'mrd', label: 'MRD', description: 'Medical Records Department archival, compliance and retention' },
]

/**
 * Explicit, data-driven Permission Catalog.
 *
 * PENDING BACKEND CONTRACT — endpoint path, method, payload and
 * response schema require backend confirmation.
 *
 * NOTE: Keys are declared explicitly here as catalog contract items.
 * They are NOT computed by ad-hoc string concatenation in components.
 */
export const DEFAULT_PERMISSION_CATALOG_DEFINITIONS: PermissionDefinition[] = [
  // 1. IPD Admission
  { key: 'ipd_admission.read', module: 'ipd_admission', action: 'read', label: 'View IPD Admissions' },
  { key: 'ipd_admission.write', module: 'ipd_admission', action: 'write', label: 'Create IPD Admission' },
  { key: 'ipd_admission.edit', module: 'ipd_admission', action: 'edit', label: 'Edit IPD Admission' },
  { key: 'ipd_admission.delete', module: 'ipd_admission', action: 'delete', label: 'Cancel/Delete IPD Admission' },

  // 2. Billing
  { key: 'billing.read', module: 'billing', action: 'read', label: 'View Invoices & Tariffs' },
  { key: 'billing.write', module: 'billing', action: 'write', label: 'Generate Invoices' },
  { key: 'billing.edit', module: 'billing', action: 'edit', label: 'Modify Invoices & Discounts' },
  { key: 'billing.delete', module: 'billing', action: 'delete', label: 'Void/Delete Invoices' },

  // 3. Allotted Beds
  { key: 'allotted_beds.read', module: 'allotted_beds', action: 'read', label: 'View Bed Allotments' },
  { key: 'allotted_beds.write', module: 'allotted_beds', action: 'write', label: 'Allot Beds' },
  { key: 'allotted_beds.edit', module: 'allotted_beds', action: 'edit', label: 'Transfer/Reassign Beds' },
  { key: 'allotted_beds.delete', module: 'allotted_beds', action: 'delete', label: 'Discharge/Remove Bed Allotment' },

  // 4. Bed Management
  { key: 'bed_management.read', module: 'bed_management', action: 'read', label: 'View Ward Configuration' },
  { key: 'bed_management.write', module: 'bed_management', action: 'write', label: 'Add Beds & Wards' },
  { key: 'bed_management.edit', module: 'bed_management', action: 'edit', label: 'Update Bed Status' },
  { key: 'bed_management.delete', module: 'bed_management', action: 'delete', label: 'Decommission Beds' },

  // 5. Treatment Plan
  { key: 'treatment_plan.read', module: 'treatment_plan', action: 'read', label: 'View Treatment Plans' },
  { key: 'treatment_plan.write', module: 'treatment_plan', action: 'write', label: 'Create Treatment Orders' },
  { key: 'treatment_plan.edit', module: 'treatment_plan', action: 'edit', label: 'Update Clinical Orders' },
  { key: 'treatment_plan.delete', module: 'treatment_plan', action: 'delete', label: 'Revoke Clinical Orders' },

  // 6. Doctor IPD Desk
  { key: 'doctor_ipd_desk.read', module: 'doctor_ipd_desk', action: 'read', label: 'View Inpatient Doctor Desk' },
  { key: 'doctor_ipd_desk.write', module: 'doctor_ipd_desk', action: 'write', label: 'Add Doctor Consultations' },
  { key: 'doctor_ipd_desk.edit', module: 'doctor_ipd_desk', action: 'edit', label: 'Edit Clinical Reviews' },
  { key: 'doctor_ipd_desk.delete', module: 'doctor_ipd_desk', action: 'delete', label: 'Remove Doctor Evaluation' },

  // 7. OT Schedule
  { key: 'ot_schedule.read', module: 'ot_schedule', action: 'read', label: 'View OT Timetable' },
  { key: 'ot_schedule.write', module: 'ot_schedule', action: 'write', label: 'Book Surgery / OT Slot' },
  { key: 'ot_schedule.edit', module: 'ot_schedule', action: 'edit', label: 'Reschedule Surgery' },
  { key: 'ot_schedule.delete', module: 'ot_schedule', action: 'delete', label: 'Cancel Surgery Slot' },

  // 8. Nursing Station
  { key: 'nursing_station.read', module: 'nursing_station', action: 'read', label: 'View Vitals & Charting' },
  { key: 'nursing_station.write', module: 'nursing_station', action: 'write', label: 'Log Vitals & Meds' },
  { key: 'nursing_station.edit', module: 'nursing_station', action: 'edit', label: 'Update Medication Log' },
  { key: 'nursing_station.delete', module: 'nursing_station', action: 'delete', label: 'Delete Nurse Entry' },

  // 9. Reporting
  { key: 'reporting.read', module: 'reporting', action: 'read', label: 'View Facility Reports' },
  { key: 'reporting.write', module: 'reporting', action: 'write', label: 'Generate Custom Reports' },
  { key: 'reporting.edit', module: 'reporting', action: 'edit', label: 'Modify Report Templates' },
  { key: 'reporting.delete', module: 'reporting', action: 'delete', label: 'Delete Reports' },

  // 10. Laboratory
  { key: 'laboratory.read', module: 'laboratory', action: 'read', label: 'View Lab Investigations' },
  { key: 'laboratory.write', module: 'laboratory', action: 'write', label: 'Order Diagnostic Tests' },
  { key: 'laboratory.edit', module: 'laboratory', action: 'edit', label: 'Enter Lab Results' },
  { key: 'laboratory.delete', module: 'laboratory', action: 'delete', label: 'Cancel Lab Tests' },

  // 11. Discharge Summary
  { key: 'discharge_summary.read', module: 'discharge_summary', action: 'read', label: 'View Discharge Summaries' },
  { key: 'discharge_summary.write', module: 'discharge_summary', action: 'write', label: 'Draft Discharge Summary' },
  { key: 'discharge_summary.edit', module: 'discharge_summary', action: 'edit', label: 'Finalize Discharge Summary' },
  { key: 'discharge_summary.delete', module: 'discharge_summary', action: 'delete', label: 'Revoke Discharge Summary' },

  // 12. MRD
  { key: 'mrd.read', module: 'mrd', action: 'read', label: 'Search Medical Records' },
  { key: 'mrd.write', module: 'mrd', action: 'write', label: 'Archive Clinical File' },
  { key: 'mrd.edit', module: 'mrd', action: 'edit', label: 'Update Record Metadata' },
  { key: 'mrd.delete', module: 'mrd', action: 'delete', label: 'Purge Expired Records' },
]

export const DEFAULT_PERMISSION_CATALOG: PermissionCatalog = {
  version: '2026.10',
  modules: FIGMA_PERMISSION_MODULES,
  permissions: DEFAULT_PERMISSION_CATALOG_DEFINITIONS,
}

const CRUD_ACTIONS: MatrixAction[] = ['read', 'write', 'edit', 'delete']

/**
 * Transforms a catalog list into structured ModulePermissionRow objects
 * for clean consumption by the PermissionMatrixTable component.
 */
export function buildModulePermissionRows(
  definitions: PermissionDefinition[] = DEFAULT_PERMISSION_CATALOG_DEFINITIONS,
  modules: ModuleMetadata[] = FIGMA_PERMISSION_MODULES
): ModulePermissionRow[] {
  return modules.map((mod) => {
    const actions = CRUD_ACTIONS.map((action) => {
      const def = definitions.find((p) => p.module === mod.key && p.action === action)
      return {
        action,
        definition: def,
        permissionKey: def?.key,
      }
    })

    return {
      moduleKey: mod.key,
      moduleLabel: mod.label,
      description: mod.description,
      actions,
    }
  })
}
