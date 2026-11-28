import React from 'react'
import { cn } from '@/lib/utils'

export interface TableColumn<T> {
  id: string
  header: React.ReactNode
  accessorKey?: keyof T
  cell?: (item: T, index: number) => React.ReactNode
  className?: string
  headerClassName?: string
  align?: 'left' | 'center' | 'right'
  width?: string
}

export interface DataTableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  keyExtractor: (item: T) => string | number
  selectable?: boolean
  selectedIds?: (string | number)[]
  onSelectionChange?: (ids: (string | number)[]) => void
  isLoading?: boolean
  emptyState?: React.ReactNode
  className?: string
}

/**
 * DataTable: Reusable, responsive table foundation matching Figma tables.
 *
 * Supports:
 * - Declarative column definitions
 * - Header multi-select & row checkboxes
 * - Loading skeletons
 * - Custom empty states
 * - Action columns & badge rendering
 */
export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  isLoading = false,
  emptyState,
  className,
}: DataTableProps<T>): React.ReactElement {
  const allIds = data.map(keyExtractor)
  const isAllSelected = data.length > 0 && allIds.every((id) => selectedIds.includes(id))
  const isSomeSelected = selectedIds.length > 0 && !isAllSelected

  const handleSelectAll = () => {
    if (isAllSelected) {
      onSelectionChange?.([])
    } else {
      onSelectionChange?.(allIds)
    }
  }

  const handleSelectRow = (id: string | number) => {
    if (selectedIds.includes(id)) {
      onSelectionChange?.(selectedIds.filter((item) => item !== id))
    } else {
      onSelectionChange?.([...selectedIds, id])
    }
  }

  return (
    <div className={cn('w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs', className)}>
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 border-collapse">
          {/* Table Header */}
          <thead className="border-b border-slate-200/90 bg-white text-[11px] font-bold uppercase tracking-wider text-slate-500 select-none">
            <tr>
              {selectable && (
                <th scope="col" className="w-12 py-3.5 pl-4 pr-2 text-center">
                  <input
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={isAllSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = isSomeSelected
                    }}
                    onChange={handleSelectAll}
                    className="h-4 w-4 rounded-md border-slate-300 text-[#0F56B3] focus:ring-[#0F56B3] cursor-pointer"
                  />
                </th>
              )}

              {columns.map((col) => (
                <th
                  key={col.id}
                  scope="col"
                  style={{ width: col.width }}
                  className={cn(
                    'py-3.5 px-4 font-bold',
                    col.align === 'center' && 'text-center',
                    col.align === 'right' && 'text-right',
                    col.headerClassName
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              // Loading Skeleton Rows
              Array.from({ length: 4 }).map((_, rIdx) => (
                <tr key={`skeleton-${rIdx}`} className="animate-pulse">
                  {selectable && (
                    <td className="py-4 pl-4 pr-2 text-center">
                      <div className="mx-auto h-4 w-4 rounded-md bg-slate-200" />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={`skeleton-col-${col.id}`} className="py-4 px-4">
                      <div className="h-4 w-3/4 rounded-md bg-slate-200" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              // Empty State Row
              <tr>
                <td
                  colSpan={selectable ? columns.length + 1 : columns.length}
                  className="py-12 text-center"
                >
                  {emptyState ?? (
                    <p className="text-xs text-slate-400">No records found.</p>
                  )}
                </td>
              </tr>
            ) : (
              // Data Rows
              data.map((item, rowIdx) => {
                const rowId = keyExtractor(item)
                const isSelected = selectedIds.includes(rowId)

                return (
                  <tr
                    key={String(rowId)}
                    className={cn(
                      'transition-colors',
                      isSelected ? 'bg-blue-50/30' : 'hover:bg-slate-50/70'
                    )}
                  >
                    {selectable && (
                      <td className="py-3.5 pl-4 pr-2 text-center">
                        <input
                          type="checkbox"
                          aria-label={`Select row ${rowIdx + 1}`}
                          checked={isSelected}
                          onChange={() => handleSelectRow(rowId)}
                          className="h-4 w-4 rounded-md border-slate-300 text-[#0F56B3] focus:ring-[#0F56B3] cursor-pointer"
                        />
                      </td>
                    )}

                    {columns.map((col) => {
                      const content = col.cell
                        ? col.cell(item, rowIdx)
                        : col.accessorKey
                          ? String(item[col.accessorKey] ?? '')
                          : null

                      return (
                        <td
                          key={col.id}
                          className={cn(
                            'py-3.5 px-4 align-middle',
                            col.align === 'center' && 'text-center',
                            col.align === 'right' && 'text-right',
                            col.className
                          )}
                        >
                          {content}
                        </td>
                      )
                    })}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
