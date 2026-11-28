import React from 'react'
import { GlobalSearchBar } from '../header/GlobalSearchBar'
import { HeaderActionGroup } from '../header/HeaderActionGroup'
import { UserProfileDropdown } from '../header/UserProfileDropdown'
import { ActiveFacilityBadge } from '../header/ActiveFacilityBadge'
import { cn } from '@/lib/utils'

interface DashboardHeaderProps {
  className?: string
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  className,
}) => {
  return (
    <header
      className={cn(
        'sticky top-0 z-10 flex h-16 w-full items-center justify-between bg-[#EDF2F7] px-6 transition-colors',
        className
      )}
    >
      {/* Center/Left: Long Search Bar Pill */}
      <div className="flex flex-1 items-center max-w-xl">
        <GlobalSearchBar />
      </div>

      {/* Right: Active Facility Badge, Action Icons, & User Profile Pill */}
      <div className="flex items-center gap-3 shrink-0">
        <ActiveFacilityBadge />
        <HeaderActionGroup />
        <UserProfileDropdown />
      </div>
    </header>
  )
}
