import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, ChevronsUpDown } from 'lucide-react'
import { useDashboardContext } from '../../hooks/useDashboardContext'
import { cn } from '@/lib/utils'

interface ActiveFacilityBadgeProps {
  className?: string
}

/**
 * Compact, active-facility badge rendered in the application shell header.
 * Displays the currently active facility name, code/type, and allows
 * multi-facility users to quickly navigate to the facility switcher.
 */
export const ActiveFacilityBadge: React.FC<ActiveFacilityBadgeProps> = ({ className }) => {
  const navigate = useNavigate()
  const { data: context, isLoading } = useDashboardContext()

  const currentFacility =
    context?.currentFacility ?? context?.currentBranch ?? context?.current_branch ?? null
  const availableBranches =
    context?.availableBranches ?? context?.available_branches ?? []

  const canSwitch = availableBranches.length > 1
  const facilityName = isLoading
    ? 'Loading...'
    : currentFacility?.name || 'No Facility Assigned'

  const content = (
    <>
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F56B3]/10 text-[#0F56B3] shrink-0">
        <Building2 className="h-3.5 w-3.5" />
      </div>
      <div className="flex flex-col text-left">
        <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400 leading-none">
          Current Facility
        </span>
        <span
          className="text-xs font-semibold text-slate-800 leading-tight max-w-[170px] truncate"
          title={facilityName}
        >
          {facilityName}
        </span>
      </div>
      {canSwitch && (
        <ChevronsUpDown className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-0.5" />
      )}
    </>
  )

  if (canSwitch) {
    return (
      <button
        type="button"
        onClick={() => navigate('/select-facility')}
        title="Click to switch facility"
        className={cn(
          'hidden md:flex items-center gap-2 rounded-full border border-slate-200/90 bg-white py-1 pr-3 pl-1.5 shadow-2xs select-none transition-colors hover:bg-slate-50 hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3]/30 cursor-pointer',
          className
        )}
      >
        {content}
      </button>
    )
  }

  return (
    <div
      className={cn(
        'hidden md:flex items-center gap-2 rounded-full border border-slate-200/90 bg-white py-1 pr-3.5 pl-1.5 shadow-2xs select-none',
        className
      )}
    >
      {content}
    </div>
  )
}
