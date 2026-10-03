import React from 'react'
import { Bell, CircleHelp, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

interface HeaderActionGroupProps {
  className?: string
  hasUnreadNotifications?: boolean
}

export const HeaderActionGroup: React.FC<HeaderActionGroupProps> = ({
  className,
  hasUnreadNotifications = true,
}) => {
  return (
    <div className={cn('flex items-center gap-2 select-none', className)}>
      {/* Notifications Button */}
      <button
        type="button"
        aria-label="View notifications"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-600 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3]/30"
      >
        <Bell className="h-4 w-4" />
        {hasUnreadNotifications && (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-white" />
        )}
      </button>

      {/* Help Button */}
      <button
        type="button"
        aria-label="Get help and documentation"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-600 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3]/30"
      >
        <CircleHelp className="h-4 w-4" />
      </button>

      {/* Settings Button */}
      <button
        type="button"
        aria-label="Open settings"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-600 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3]/30"
      >
        <Settings className="h-4 w-4" />
      </button>
    </div>
  )
}
