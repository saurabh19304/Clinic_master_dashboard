import React from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SelectableCardProps {
  selected: boolean
  onSelect?: () => void
  disabled?: boolean
  title: React.ReactNode
  description?: React.ReactNode
  metadata?: React.ReactNode
  variant?: 'radio' | 'checkbox'
  icon?: React.ReactNode
  badge?: React.ReactNode
  className?: string
}

/**
 * SelectableCard: Reusable selection card for roles, users, groups, and entity types.
 *
 * Visual states:
 * - Selected: #0F56B3 border, blue-50/40 background tint, blue filled circle with checkmark
 * - Unselected: slate-200 border, white background, empty circular outline
 * - Disabled: Reduced opacity, non-interactive
 */
export const SelectableCard: React.FC<SelectableCardProps> = ({
  selected,
  onSelect,
  disabled = false,
  title,
  description,
  metadata,
  variant = 'radio',
  icon,
  badge,
  className,
}) => {
  const handleClick = () => {
    if (!disabled && onSelect) {
      onSelect()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === ' ' || e.key === 'Enter') && !disabled && onSelect) {
      e.preventDefault()
      onSelect()
    }
  }

  return (
    <div
      role={variant}
      aria-checked={selected}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        'group relative flex w-full items-start justify-between rounded-xl border p-4 text-left transition-all',
        selected
          ? 'border-[#0F56B3] bg-blue-50/35 ring-1 ring-[#0F56B3]/25 shadow-xs'
          : 'border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/40',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        className
      )}
    >
      <div className="flex items-start gap-3.5 pr-3">
        {/* Visual Indicator (Radio / Checkbox Circle) */}
        <div
          className={cn(
            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-all',
            selected
              ? 'bg-[#0F56B3] text-white'
              : 'border-2 border-slate-300 bg-white group-hover:border-slate-400'
          )}
        >
          {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
        </div>

        {/* Optional Leading Icon */}
        {icon && <div className="shrink-0">{icon}</div>}

        {/* Content details */}
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="text-xs font-bold text-slate-900 leading-snug">
              {title}
            </div>
            {badge && <div>{badge}</div>}
          </div>

          {description && (
            <div className="text-xs text-slate-500 leading-relaxed">
              {description}
            </div>
          )}

          {metadata && (
            <div className="text-[11px] text-slate-400 pt-0.5">
              {metadata}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
