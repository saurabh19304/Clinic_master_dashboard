import React, { useState } from 'react'
import { DashboardHeader } from './DashboardHeader'
import { DashboardSidebar } from './DashboardSidebar'
import { DashboardMain } from './DashboardMain'
import { cn } from '@/lib/utils'

interface DashboardLayoutProps {
  children?: React.ReactNode
  className?: string
  onResetLayout?: () => void
  onAddWidgets?: () => void
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  className,
  onResetLayout,
  onAddWidgets,
}) => {
  // Local state for sidebar expand/collapse (defaults to compact rail on initial load)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true)

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev)
  }

  return (
    <div
      className={cn(
        'flex h-screen w-full overflow-hidden bg-[#EDF2F7] text-slate-900 antialiased',
        className
      )}
    >
      {/* 1. Left Full-Height Sidebar matching Figma */}
      <DashboardSidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={handleToggleSidebar}
      />

      {/* 2. Right Main Column: Top Header + Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <DashboardHeader />
        <DashboardMain
          onResetLayout={onResetLayout}
          onAddWidgets={onAddWidgets}
        >
          {children}
        </DashboardMain>
      </div>
    </div>
  )
}
