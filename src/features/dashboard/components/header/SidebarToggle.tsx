import React from 'react'
import { cn } from '@/lib/utils'

interface SidebarToggleProps {
  isCollapsed?: boolean
  onToggle: () => void
  className?: string
}

export const SidebarToggle: React.FC<SidebarToggleProps> = ({
  isCollapsed = false,
  onToggle,
  className,
}) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/50 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3]/40',
        className
      )}
    >
      {/* Figma exact sidebar toggle icon */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5 stroke-current"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="3"
          y="4"
          width="18"
          height="16"
          rx="3.5"
          strokeWidth="1.75"
        />
        <line
          x1="9"
          y1="4"
          x2="9"
          y2="20"
          strokeWidth="1.75"
        />
        <circle
          cx="6"
          cy="9"
          r="1"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    </button>
  )
}
