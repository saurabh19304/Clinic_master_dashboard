import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { DashboardHeader } from '@/features/dashboard/components/layout/DashboardHeader'
import { DashboardSidebar } from '@/features/dashboard/components/layout/DashboardSidebar'
import { DashboardMain } from '@/features/dashboard/components/layout/DashboardMain'
import { cn } from '@/lib/utils'

interface ProtectedAppShellProps {
  className?: string
}

/**
 * ProtectedAppShell: Unified application shell for all authenticated/protected routes.
 *
 * Responsibilities:
 * - Maintains persistent DashboardHeader and DashboardSidebar across route changes.
 * - Preserves sidebar collapse/expand interaction state across page navigation.
 * - Dynamically hosts route content via React Router's <Outlet /> inside DashboardMain.
 */
export const ProtectedAppShell: React.FC<ProtectedAppShellProps> = ({ className }) => {
  // Sidebar starts in compact rail mode by default, supporting smooth expansion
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
      {/* 1. Persistent Full-Height Left Navigation */}
      <DashboardSidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={handleToggleSidebar}
      />

      {/* 2. Persistent Top Header + Dynamic Route Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <DashboardHeader />
        <DashboardMain>
          <Outlet />
        </DashboardMain>
      </div>
    </div>
  )
}
