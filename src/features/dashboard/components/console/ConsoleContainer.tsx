import React from 'react'
import { ConsoleHeader } from './ConsoleHeader'
import { cn } from '@/lib/utils'

interface ConsoleContainerProps {
  title?: string
  onResetLayout?: () => void
  onAddWidgets?: () => void
  children?: React.ReactNode
  className?: string
}

export const ConsoleContainer: React.FC<ConsoleContainerProps> = ({
  title = 'Welldone Console',
  onResetLayout,
  onAddWidgets,
  children,
  className,
}) => {
  return (
    <section
      aria-label="Welldone Console Canvas"
      className={cn(
        'flex flex-1 flex-col rounded-[24px] border border-slate-200/80 bg-white p-6 sm:p-7 shadow-2xs transition-all',
        className
      )}
    >
      {/* Console Title and Action Bar */}
      <ConsoleHeader
        title={title}
        onResetLayout={onResetLayout}
        onAddWidgets={onAddWidgets}
      />

      {/* Main Canvas Body (Slot for Widget Grid) */}
      <div className="flex-1 w-full">
        {children ?? (
          <div className="flex h-72 w-full items-center justify-center rounded-2xl border border-dashed border-slate-200/80 bg-slate-50/40 p-8 text-center">
            <div className="max-w-xs space-y-1.5">
              <p className="text-sm font-semibold text-slate-700">
                Dashboard Canvas
              </p>
              <p className="text-xs text-slate-400">
                Customizable 12-column widget grid will be positioned here.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
