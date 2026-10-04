import React from 'react'
import { Outlet, Navigate } from 'react-router-dom'
import { useDashboardContext } from '../../hooks/useDashboardContext'
import { useAuth } from '@/features/auth/hooks/useAuth'
import type { DashboardBranch } from '../../types/context.types'
import { isFacilitySessionConfirmed } from '../../utils/facilitySession'
import { AlertCircle, Building2, RefreshCw, LogOut } from 'lucide-react'

interface FacilityContextGuardProps {
  children?: React.ReactNode
}

/**
 * FacilityContextGuard: Validates and enforces active healthcare facility context
 * before mounting protected application shells and dashboard features.
 *
 * Handles:
 * 1. Loading: Displays professional workspace bootstrap screen.
 * 2. Error: Displays connection failure with Retry and Sign Out options.
 * 3. Zero Facilities: Blocks access with a clear administrator guidance alert.
 * 4. Single Facility: Automatically proceeds into the workspace without showing a selector.
 * 5. Multiple Facilities:
 *    - If facility has been confirmed for this session, proceeds into the workspace.
 *    - If facility has not been confirmed for this session, redirects to /select-facility.
 */
export const FacilityContextGuard: React.FC<FacilityContextGuardProps> = ({ children }) => {
  const { data: context, isLoading, isError, refetch } = useDashboardContext()
  const { logout } = useAuth()

  // 1. Loading State
  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#EDF2F7] antialiased">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#0F56B3]/25 border-t-[#0F56B3]" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-800">
              Initializing Workspace
            </h2>
            <p className="text-xs text-slate-500">
              Resolving facility context and clinical rights...
            </p>
          </div>
        </div>
      </div>
    )
  }

  // 2. Context Error State
  if (isError || !context) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#EDF2F7] px-4 antialiased">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-8 shadow-sm text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-8 ring-red-50/50">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Unable to Load Facility Context
          </h2>
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
            We encountered a problem establishing your healthcare facility session.
            Please retry or sign out to refresh credentials.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => void refetch()}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F56B3] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 text-slate-400" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  const availableBranches: DashboardBranch[] =
    context.availableBranches ?? context.available_branches ?? []

  // 3. Zero Facilities Assigned
  if (availableBranches.length === 0) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#EDF2F7] px-4 antialiased">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-8 shadow-sm text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-8 ring-amber-50/50">
            <Building2 className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            No Assigned Facilities
          </h2>
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
            Your account is authenticated, but no active clinic or hospital facility
            has been assigned to your profile. Please contact your organization administrator.
          </p>

          <div className="mt-6">
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // 4. Single Facility -> Automatically Proceed without selector
  if (availableBranches.length === 1) {
    return children ? <>{children}</> : <Outlet />
  }

  // 5. Multiple Facilities -> Redirect to dedicated selection screen if not confirmed for this session
  if (!isFacilitySessionConfirmed()) {
    return <Navigate to="/select-facility" replace />
  }

  return children ? <>{children}</> : <Outlet />
}
