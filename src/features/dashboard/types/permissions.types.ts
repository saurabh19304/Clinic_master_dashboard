/**
 * Known capability/permission strings documented for the Master Dashboard BFF.
 * Frontend authorization evaluates these capability strings rather than numeric role IDs.
 */
export type KnownDashboardPermission =
  | 'dashboard.view'
  | 'dashboard_summary.view'
  | 'modules.view'
  | 'appointments.view'
  | 'patient_search.view'
  | 'revenue.view'

/**
 * Role details associated with the user's permissions within the facility context.
 */
export interface DashboardRoleDetails {
  id: string | number
  key: string
  label: string
  source: string
}

/**
 * Live Master Dashboard permissions response payload.
 * Provided by GET /apiV1/master-dashboard/permissions/ wrapped in ApiResponse<T>.
 */
export interface DashboardPermissions {
  facility_id: string | number
  role: DashboardRoleDetails
  permissions: string[]
  mapping_version: string | number
}

export type {
  PermissionDefinition,
  MatrixAction,
  MatrixActionDefinition,
  ModulePermissionRow,
  ModuleMetadata,
  PermissionCatalog,
} from '@/features/permissions/types/permissionCatalog.types'
