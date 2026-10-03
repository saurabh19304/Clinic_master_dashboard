import React from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ConsoleHeaderProps {
  title?: string
  onResetLayout?: () => void
  onAddWidgets?: () => void
  className?: string
}

export const ConsoleHeader: React.FC<ConsoleHeaderProps> = ({
  title = 'Welldone Console',
  onResetLayout,
  onAddWidgets,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between select-none pb-5',
        className
      )}
    >
      {/* Console Section Title */}
      <h1 className="text-xl sm:text-[22px] font-bold tracking-tight text-[#1E293B]">
        {title}
      </h1>

      {/* Action Controls matching Figma Pill Buttons */}
      <div className="flex items-center gap-3">
        {/* + Reset Dashboard layout Outline Pill Button */}
        <button
          type="button"
          onClick={onResetLayout}
          className="inline-flex h-9 items-center justify-center rounded-full border border-[#0D59B2] bg-white px-5 text-sm font-medium text-[#0D59B2] shadow-2xs transition-colors hover:bg-blue-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D59B2]/30 active:scale-[0.98]"
        >
          <Plus className="mr-1.5 h-4 w-4 stroke-[2.2]" />
          <span>Reset Dashboard layout</span>
        </button>

        {/* + Add Widgets Primary Pill Button */}
        <button
          type="button"
          onClick={onAddWidgets}
          className="inline-flex h-9 items-center justify-center rounded-full bg-[#0B3B70] px-5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#0B3B70]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3B70]/40 active:scale-[0.98]"
        >
          <Plus className="mr-1.5 h-4 w-4 stroke-[2.2]" />
          <span>Add Widgets</span>
        </button>
      </div>
    </div>
  )
}
