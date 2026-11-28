/**
 * Permission Catalog and Matrix Data Contracts
 *
 * Decouples the UI Matrix representation (Module × Action)
 * from the canonical backend capability strings.
 */

export type MatrixAction = 'read' | 'write' | 'edit' | 'delete'

export interface PermissionDefinition {
  /**
   * Canonical backend capability key.
   * Examples: 'ipd.view', 'billing.create', 'mrd.archive'
   */
  key: string

  /**
   * Domain module identifier.
   * Examples: 'ipd_admission', 'billing', 'laboratory'
   */
  module: string

  /**
   * UI matrix action slot.
   * Values: 'read' | 'write' | 'edit' | 'delete' | custom string
   */
  action: MatrixAction | string

  /**
   * Human-readable label for the privilege.
   */
  label: string

  /**
   * Optional privilege description.
   */
  description?: string
}

export interface MatrixActionDefinition {
  action: MatrixAction
  definition?: PermissionDefinition
  permissionKey?: string
}

export interface ModulePermissionRow {
  moduleKey: string
  moduleLabel: string
  description?: string
  actions: MatrixActionDefinition[]
}

export interface ModuleMetadata {
  key: string
  label: string
  description?: string
}

export interface PermissionCatalog {
  version: string
  modules: ModuleMetadata[]
  permissions: PermissionDefinition[]
}
