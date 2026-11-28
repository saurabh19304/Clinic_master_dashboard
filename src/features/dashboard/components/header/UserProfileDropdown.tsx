import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, User, Building, Shield, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useDashboardContext } from '@/features/dashboard/hooks/useDashboardContext'

interface UserProfileDropdownProps {
  displayName?: string
  avatarUrl?: string
  className?: string
}

/**
 * Extracts clean 2-letter initials from user display name,
 * skipping professional prefixes (Dr., Mr., etc.) for clarity.
 */
const getInitials = (name: string): string => {
  if (!name || name === 'Loading...') return 'WD'
  const cleaned = name.replace(/^(dr|mr|mrs|ms)\.?\s+/i, '')
  const parts = cleaned.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/**
 * UserProfileDropdown: Authenticated user identity pill & context actions menu.
 * Dynamically binds to useDashboardContext() for real user profile, active role,
 * and current healthcare facility state.
 */
export const UserProfileDropdown: React.FC<UserProfileDropdownProps> = ({
  displayName: propDisplayName,
  avatarUrl,
  className,
}) => {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { data: context, isLoading } = useDashboardContext()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const user = context?.user
  const role = context?.role
  const currentFacility =
    context?.currentFacility ?? context?.currentBranch ?? context?.current_branch ?? null

  // Dynamic user data with sensible fallbacks
  const displayName =
    propDisplayName ??
    (isLoading ? 'Loading...' : user?.name || 'Healthcare User')

  const roleName = isLoading
    ? 'Loading profile...'
    : role?.name || 'Practitioner'

  const userContactOrEmail = user?.contact || user?.email || ''
  const facilityName = currentFacility?.name || 'No Facility Assigned'
  const facilityCode = currentFacility?.code
  const facilityType = currentFacility?.type
  const initials = getInitials(displayName)

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  return (
    <div ref={menuRef} className={cn('relative select-none', className)}>
      {/* Profile Trigger Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white py-1 pr-3 pl-1 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3]/30 cursor-pointer"
      >
        {/* User Photo Avatar or Initials Fallback */}
        <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#0F56B3]/10 text-[#0F56B3] ring-1 ring-slate-200/60 font-semibold text-xs shrink-0">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        {/* Display Name */}
        <span className="text-sm font-semibold text-[#1E293B] max-w-[150px] truncate">
          {displayName}
        </span>

        {/* Chevron Icon */}
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 text-slate-400 transition-transform duration-200',
            isOpen && 'rotate-180 text-slate-700'
          )}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-lg ring-1 ring-black/5 animate-in fade-in-0 zoom-in-95"
        >
          {/* User Details Header */}
          <div className="px-3 py-2.5">
            <p className="text-sm font-bold text-slate-900 leading-snug truncate">
              {displayName}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-xs">
              <span className="font-medium text-slate-600">{roleName}</span>
              {userContactOrEmail && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-400 font-mono text-[11px] truncate max-w-[120px]">
                    {userContactOrEmail}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Active Facility Card inside Dropdown */}
          <div className="mx-2 mb-2 rounded-xl border border-blue-100 bg-blue-50/50 p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#0F56B3]">
                Current Facility
              </span>
              {facilityCode && (
                <span className="font-mono text-[10px] font-medium text-slate-500 bg-white/80 px-1.5 py-0.5 rounded border border-blue-200/60">
                  {facilityCode}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs font-bold text-slate-900 leading-tight truncate" title={facilityName}>
              {facilityName}
            </p>
            {facilityType && (
              <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                {String(facilityType)}
              </p>
            )}
          </div>

          <div className="my-1 h-px bg-slate-100" />

          {/* Actions */}
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            <User className="h-4 w-4 text-slate-400" />
            <span>Profile Settings</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false)
              navigate('/select-facility')
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            <Building className="h-4 w-4 text-slate-400" />
            <span>Switch Facility</span>
          </button>

          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            <Shield className="h-4 w-4 text-slate-400" />
            <span>Switch Role</span>
          </button>

          <div className="my-1 h-px bg-slate-100" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false)
              logout()
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="h-4 w-4 text-red-500" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  )
}
