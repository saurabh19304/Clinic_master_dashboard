import React from 'react'
import { cn } from '@/lib/utils'
import type { ModulePermissionRow, MatrixAction } from '../types/permissionCatalog.types'

export interface PermissionMatrixTableProps {
  rows: ModulePermissionRow[]
  selectedPermissionKeys: string[]
  onSelectionChange: (keys: string[]) => void
  disabled?: boolean
  readOnly?: boolean
  className?: string
}

const ACTION_COLUMNS: { action: MatrixAction; label: string }[] = [
  { action: 'read', label: 'READ' },
  { action: 'write', label: 'WRITE' },
  { action: 'edit', label: 'EDIT' },
  { action: 'delete', label: 'DELETE' },
]

/**
 * PermissionMatrixTable: Reusable 12-Module × 4-CRUD Permission Matrix.
 *
 * Requirements:
 * - Operates strictly on ModulePermissionRow / PermissionDefinition data contracts.
 * - Does NOT perform ad-hoc string concatenation to generate keys.
 * - ALL macro pill: selects all available actions if any are unselected, or deselects all if all are selected.
 * - Live counter at bottom left: "{N} Permissions selected".
 * - Emits clean canonical `string[]` to onSelectionChange.
 */
export const PermissionMatrixTable: React.FC<PermissionMatrixTableProps> = ({
  rows,
  selectedPermissionKeys,
  onSelectionChange,
  disabled = false,
  readOnly = false,
  className,
}) => {
  const isInteractive = !disabled && !readOnly

  // Toggles an individual permission key
  const handleToggleKey = (key: string | undefined) => {
    if (!key || !isInteractive) return

    if (selectedPermissionKeys.includes(key)) {
      onSelectionChange(selectedPermissionKeys.filter((k) => k !== key))
    } else {
      onSelectionChange([...selectedPermissionKeys, key])
    }
  }

  // Toggles the "ALL" macro for an entire module row
  const handleToggleAllForRow = (row: ModulePermissionRow) => {
    if (!isInteractive) return

    // Extract all valid keys for this row from the data contract
    const rowKeys = row.actions
      .map((a) => a.permissionKey)
      .filter((k): k is string => Boolean(k))

    if (rowKeys.length === 0) return

    const allRowKeysSelected = rowKeys.every((k) => selectedPermissionKeys.includes(k))

    if (allRowKeysSelected) {
      // Deselect all row keys
      onSelectionChange(selectedPermissionKeys.filter((k) => !rowKeys.includes(k)))
    } else {
      // Select all missing row keys
      const newKeysSet = new Set([...selectedPermissionKeys, ...rowKeys])
      onSelectionChange(Array.from(newKeysSet))
    }
  }

  return (
    <div className={cn('w-full rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs', className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 border-collapse">
          {/* Header */}
          <thead className="border-b border-slate-200/90 bg-white text-[11px] font-bold uppercase tracking-wider text-slate-500 select-none">
            <tr>
              <th scope="col" className="py-3 px-4 font-bold text-slate-500 w-1/3">
                MODULE
              </th>
              {ACTION_COLUMNS.map((col) => (
                <th key={col.action} scope="col" className="py-3 px-3 text-center font-bold text-slate-500 w-24">
                  {col.label}
                </th>
              ))}
              <th scope="col" className="py-3 px-4 text-center font-bold text-slate-500 w-20">
                ALL
              </th>
            </tr>
          </thead>

          {/* Body */}
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => {
              const rowKeys = row.actions
                .map((a) => a.permissionKey)
                .filter((k): k is string => Boolean(k))
              const isRowFullySelected =
                rowKeys.length > 0 && rowKeys.every((k) => selectedPermissionKeys.includes(k))

              return (
                <tr key={row.moduleKey} className="hover:bg-slate-50/60 transition-colors">
                  {/* Module Name & Details */}
                  <td className="py-3.5 px-4 font-semibold text-slate-800">
                    <div>{row.moduleLabel}</div>
                    {row.description && (
                      <div className="text-[10px] text-slate-400 font-normal">
                        {row.description}
                      </div>
                    )}
                  </td>

                  {/* 4 CRUD Checkbox Cells (Read, Write, Edit, Delete) */}
                  {ACTION_COLUMNS.map((col) => {
                    const actionDef = row.actions.find((a) => a.action === col.action)
                    const key = actionDef?.permissionKey
                    const isAvailable = Boolean(key)
                    const isChecked = Boolean(key && selectedPermissionKeys.includes(key))

                    return (
                      <td key={col.action} className="py-3.5 px-3 text-center align-middle">
                        {isAvailable ? (
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={!isInteractive}
                            onChange={() => handleToggleKey(key)}
                            aria-label={`${row.moduleLabel} - ${col.label}`}
                            className={cn(
                              'h-4 w-4 rounded-md border-slate-300 text-[#0F56B3] focus:ring-[#0F56B3] transition-all',
                              isInteractive ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                            )}
                          />
                        ) : (
                          <span className="text-slate-300 text-xs">—</span>
                        )}
                      </td>
                    )
                  })}

                  {/* ALL Macro Pill Button */}
                  <td className="py-3.5 px-4 text-center align-middle">
                    <button
                      type="button"
                      disabled={!isInteractive || rowKeys.length === 0}
                      onClick={() => handleToggleAllForRow(row)}
                      aria-label={`Toggle all permissions for ${row.moduleLabel}`}
                      className={cn(
                        'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide transition-all shadow-2xs',
                        isRowFullySelected
                          ? 'border border-[#0F56B3] bg-[#0F56B3] text-white hover:bg-[#0E4FA4]'
                          : 'border border-slate-300 bg-white text-slate-600 hover:border-[#0F56B3] hover:text-[#0F56B3]',
                        isInteractive ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                      )}
                    >
                      ALL
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Footer Summary Counter */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span className="font-semibold text-slate-700">
          {selectedPermissionKeys.length} Permissions selected
        </span>
      </div>
    </div>
  )
}
