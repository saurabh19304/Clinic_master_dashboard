export type KnownDashboardModuleKey =
  | 'opd_appointments'
  | 'opd_registry'
  | 'patient_profiles'
  | 'abha'
  | 'billing'

export interface DashboardModuleItem {
  key: KnownDashboardModuleKey | (string & {})
  label: string
  path: string
  permission: string
}

export interface DashboardModules {
  modules: DashboardModuleItem[]
}
