import React, { useState, useMemo } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useDashboardContext } from '../hooks/useDashboardContext'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { isMockAuthEnabled } from '@/features/auth/providers'
import { setMockActiveFacilityId } from '../services/mockDashboardContext'
import {
  setFacilitySessionConfirmed,
} from '../utils/facilitySession'
import type { DashboardBranch } from '../types/context.types'
import { BrandLogo } from '../components/header/BrandLogo'
import {
  Building2,
  Check,
  ArrowRight,
  LogOut,
  MapPin,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react'

/**
 * Dedicated Facility Selection Page for multi-facility healthcare providers.
 *
 * Requirements:
 * - Shows all facilities accessible to the authenticated user.
 * - Displays facility name, code, type, location, and operational metadata.
 * - Clearly highlights the currently active facility if one exists.
 * - Allows the user to select an alternate operating facility.
 * - In development mock mode, persists selected facility and invalidates context queries.
 * - Never calls legacy OPD endpoints or invents backend mutation endpoints.
 * - Automatically bypasses for single-facility users.
 */
export const FacilitySelectionPage: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: context, isLoading, isError, refetch } = useDashboardContext()
  const { logout } = useAuth()

  const availableBranches: DashboardBranch[] = useMemo(
    () => context?.availableBranches ?? context?.available_branches ?? [],
    [context]
  )
  const currentBranch: DashboardBranch | null =
    context?.currentBranch ?? context?.current_branch ?? null

  // User manual selection state. When null, defaults to currentBranch.id or first available facility.
  const [userSelectedBranchId, setUserSelectedBranchId] = useState<number | string | null>(null)

  const selectedBranchId =
    userSelectedBranchId ?? currentBranch?.id ?? availableBranches[0]?.id ?? null

  // 1. Loading State
  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#EDF2F7] antialiased">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#0F56B3]/25 border-t-[#0F56B3]" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-800">
              Loading Facilities
            </h2>
            <p className="text-xs text-slate-500">
              Fetching clinical privileges and accessible branches...
            </p>
          </div>
        </div>
      </div>
    )
  }

  // 2. Error State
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
            We were unable to retrieve your assigned healthcare branches.
            Please retry or sign out.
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
            Your account is authenticated, but no active clinic or hospital branch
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

  // 4. Single Facility -> Handled by redirect; return early
  if (availableBranches.length === 1) {
    setFacilitySessionConfirmed(true)
    return <Navigate to="/dashboard" replace />
  }

  // 5. Multi-Facility Selection Handler
  const handleContinue = () => {
    if (selectedBranchId === null) return

    // In development mock mode, persist the selected facility and refresh cache
    if (isMockAuthEnabled()) {
      setMockActiveFacilityId(selectedBranchId)
      void queryClient.invalidateQueries({ queryKey: ['dashboard', 'context'] })
    }

    // Mark facility selection as confirmed for this browser session
    setFacilitySessionConfirmed(true)

    // Proceed directly to Master Dashboard
    navigate('/dashboard', { replace: true })
  }

  const userName = context.user?.name || 'Healthcare Practitioner'
  const roleName = context.role?.name || 'Practitioner'

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#EDF2F7] px-4 py-8 text-slate-900 antialiased">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10 transition-all">
        {/* Brand Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3">
            <BrandLogo />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B2545]">
            Select Healthcare Facility
          </h1>
          <p className="mt-1 text-xs text-slate-500 max-w-sm">
            You have access to multiple operating branches. Select the facility for your Master Dashboard session.
          </p>

          {/* User Identity Pill */}
          <div className="mt-3.5 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/80 px-3.5 py-1 text-xs text-slate-600">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F56B3]" />
            <span className="font-semibold text-slate-800">{userName}</span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-500">{roleName}</span>
          </div>
        </div>

        {/* Facility Cards List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Accessible Facilities ({availableBranches.length})
            </span>
            <span className="text-[11px] text-slate-400">
              Click to select
            </span>
          </div>

          {availableBranches.map((branch) => {
            const isSelected = String(selectedBranchId) === String(branch.id)
            const isCurrentlyActive =
              Boolean(currentBranch?.id) && String(currentBranch?.id) === String(branch.id)

            return (
              <button
                key={String(branch.id)}
                type="button"
                onClick={() => setUserSelectedBranchId(branch.id ?? null)}
                className={`group relative flex w-full items-start justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#0F56B3] bg-blue-50/40 ring-2 ring-[#0F56B3]/20 shadow-xs'
                    : 'border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-start gap-3.5 pr-3">
                  {/* Facility Icon Avatar */}
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all ${
                      isSelected
                        ? 'bg-[#0F56B3] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/70'
                    }`}
                  >
                    <Building2 className="h-5 w-5" />
                  </div>

                  {/* Facility Details */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 leading-snug">
                        {branch.name}
                      </h3>

                      {/* Active Indicator Badge */}
                      {isCurrentlyActive && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-blue-200/80 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#0F56B3]">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Currently Active</span>
                        </span>
                      )}
                    </div>

                    {/* Metadata: Code and Type */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {branch.code && (
                        <span className="font-mono text-[11px] font-medium rounded-md bg-slate-100 px-2 py-0.5 text-slate-600">
                          {branch.code}
                        </span>
                      )}
                      {branch.type && (
                        <span className="text-slate-500">
                          {String(branch.type)}
                        </span>
                      )}
                    </div>

                    {/* Metadata: Location */}
                    {branch.location && (
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 pt-0.5">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="line-clamp-1">{String(branch.location)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Radio Selection Checkmark */}
                <div
                  className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all ${
                    isSelected
                      ? 'border-[#0F56B3] bg-[#0F56B3] text-white'
                      : 'border-slate-300 bg-white group-hover:border-slate-400'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                </div>
              </button>
            )
          })}
        </div>

        {/* Action Controls */}
        <div className="mt-8 flex flex-col gap-3">
          <button
            type="button"
            disabled={selectedBranchId === null}
            onClick={handleContinue}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-3 px-4 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#0E4FA4] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F56B3]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Continue to Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5 text-slate-400" />
            <span>Sign out and use another account</span>
          </button>
        </div>
      </div>
    </div>
  )
}
