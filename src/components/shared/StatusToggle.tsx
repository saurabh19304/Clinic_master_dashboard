import React from 'react'
import { cn } from '@/lib/utils'

export interface StatusToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  label?: string
  showLabel?: boolean
  className?: string
  id?: string
}

/**
 * StatusToggle: Reusable iOS-style active/inactive pill switch matching Figma.
 *
 * Used for toggling active user status, active group status, and operational flags.
 */
export const StatusToggle: React.FC<StatusToggleProps> = ({
  checked,
  onChange,
  disabled = false,
  label = 'Active',
  showLabel = true,
  className,
  id,
}) => {
  const handleToggle = () => {
    if (!disabled) {
      onChange(!checked)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === ' ' || e.key === 'Enter') && !disabled) {
      e.preventDefault()
      onChange(!checked)
    }
  }

  return (
    <div className={cn('inline-flex items-center gap-2 select-none', className)}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-disabled={disabled}
        disabled={disabled}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] focus-visible:ring-offset-2',
          checked ? 'bg-[#22C55E]' : 'bg-slate-300',
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        )}
      >
        <span
          className={cn(
            'inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ease-in-out',
            checked ? 'translate-x-4.5' : 'translate-x-1'
          )}
        />
      </button>

      {showLabel && label && (
        <span
          className={cn(
            'text-xs font-semibold transition-colors',
            checked ? 'text-slate-800' : 'text-slate-400',
            disabled && 'opacity-60'
          )}
        >
          {label}
        </span>
      )}
    </div>
  )
}
