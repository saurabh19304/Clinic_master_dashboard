import React, { useState, useMemo } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useDashboardContext } from '../hooks/useDashboardContext'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { isMockAuthEnabled } from '@/features/auth/providers'
import {
  setMockActiveFacilityId,
  getMockPendingInvites,
  acceptMockPendingInvite,
  rejectMockPendingInvite,
  type MockPendingInvite,
} from '../services/mockDashboardContext'
import { setFacilitySessionConfirmed } from '../utils/facilitySession'
import type { DashboardBranch } from '../types/context.types'
import {
  Plus,
  LogOut,
  User,
  CheckCircle2,
  Building2,
  AlertCircle,
  RefreshCw,
  Mail,
  ChevronDown,
  Info,
} from 'lucide-react'

/**
 * Dedicated Facility Selection Page for healthcare practitioners.
 *
 * Visual Parity with OPD "Select Office":
 * - Welldone top branding bar with user avatar & dropdown menu.
 * - "Hii, {userName}" greeting and guidance text.
 * - "+ New Clinic/ Hospital" action button.
 * - Tabs: "Your Clinics" and "Pending Requests" with count badge.
 * - 90px square avatar cards with branch name, establishment name, address, and role.
 * - "Go to Clinic" direct entry button.
 * - Pending Requests acceptance and rejection workflow.
 * - Polished Zero-Facility state with onboarding instructions.
 */
export const FacilitySelectionPage: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: context, isLoading, isError, refetch } = useDashboardContext()
  const { logout } = useAuth()

  const [activeTab, setActiveTab] = useState<'clinics' | 'pending'>('clinics')
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const [newClinicModalOpen, setNewClinicModalOpen] = useState(false)
  const [actionNotice, setActionNotice] = useState<string | null>(null)

  const availableBranches: DashboardBranch[] = useMemo(
    () => context?.availableBranches ?? context?.available_branches ?? [],
    [context]
  )
  const currentBranch: DashboardBranch | null =
    context?.currentBranch ?? context?.current_branch ?? null

  const userContact = context?.user?.contact || '9999900001'
  const userName = context?.user?.name || 'Healthcare Practitioner'
  const userEmail = context?.user?.email || 'practitioner@welldonehealth.com'
  const roleName = context?.role?.name || 'Practitioner'

  // Load pending invites (mock mode supported with pure derived state)
  const [removedInviteIds, setRemovedInviteIds] = useState<string[]>([])

  const pendingInvites = useMemo<MockPendingInvite[]>(() => {
    if (isMockAuthEnabled() && userContact) {
      const allInvites = getMockPendingInvites(userContact)
      return allInvites.filter((inv) => !removedInviteIds.includes(String(inv.id)))
    }
    return []
  }, [userContact, removedInviteIds])

  // Single facility auto-continuation (when not in pending-review or zero-facility)
  if (!isLoading && !isError && availableBranches.length === 1 && pendingInvites.length === 0) {
    setFacilitySessionConfirmed(true)
    return <Navigate to="/dashboard" replace />
  }

  // 1. Loading State
  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-slate-50 antialiased">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#0F56B3]/20 border-t-[#0F56B3]" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-800">Loading Facilities</h2>
            <p className="text-xs text-slate-500">
              Retrieving clinical privileges and assigned branches...
            </p>
          </div>
        </div>
      </div>
    )
  }

  // 2. Error State
  if (isError || !context) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-slate-50 px-4 antialiased">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Unable to Load Facility Context</h2>
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
            We were unable to retrieve your assigned healthcare branches. Please retry or sign out.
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

  // Select Facility & Enter Dashboard
  const handleSelectFacility = (branch: DashboardBranch) => {
    if (branch.id === undefined || branch.id === null) return

    if (isMockAuthEnabled()) {
      setMockActiveFacilityId(branch.id)
      void queryClient.invalidateQueries({ queryKey: ['dashboard', 'context'] })
    }

    setFacilitySessionConfirmed(true)
    navigate('/dashboard', { replace: true })
  }

  // Accept pending invitation
  const handleAcceptInvite = async (invite: MockPendingInvite) => {
    if (isMockAuthEnabled()) {
      acceptMockPendingInvite(userContact, invite.id)
      setRemovedInviteIds((prev) => [...prev, String(invite.id)])
      await queryClient.invalidateQueries({ queryKey: ['dashboard', 'context'] })
      setActionNotice(`Invitation for ${invite.branchName} accepted! You can now enter the clinic.`)
      setActiveTab('clinics')
    }
  }

  // Reject pending invitation
  const handleRejectInvite = (invite: MockPendingInvite) => {
    if (isMockAuthEnabled()) {
      rejectMockPendingInvite(userContact, invite.id)
      setRemovedInviteIds((prev) => [...prev, String(invite.id)])
      setActionNotice(`Invitation for ${invite.branchName} was declined.`)
    }
  }

  return (
    <div className="min-h-screen bg-white text-slate-800 antialiased flex flex-col">
      {/* 1. OPD-Matching Header Bar */}
      <header className="border-b border-slate-200/90 bg-white px-6 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <img
              src="/images/welldone.png"
              alt="Welldone Health"
              className="h-10 w-auto object-contain"
            />
          </div>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 p-1 pr-3 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F56B3] text-white">
                <User className="h-4 w-4" />
              </div>
              <span className="text-xs font-semibold text-slate-700 max-w-[120px] truncate hidden sm:inline">
                {userName}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {userDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setUserDropdownOpen(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg z-50">
                  <div className="px-2 py-1.5 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-800 truncate">{userName}</p>
                    <p className="text-[11px] text-slate-400 truncate">{userEmail}</p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setUserDropdownOpen(false)
                        logout()
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Action Notification Banner */}
      {actionNotice && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-2.5 text-center text-xs font-medium text-emerald-800 flex items-center justify-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="ml-3 text-emerald-600 hover:text-emerald-900 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2. Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Title & Action Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Hii, {userName}
            </h1>
            <p className="mt-1 text-sm text-slate-500 max-w-xl">
              You are a part of the following Clinic/Hospitals. Go to the Clinic/Hospital which you
              wish to access now.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNewClinicModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F56B3] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#0E4FA4] shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>New Clinic/ Hospital</span>
          </button>
        </div>

        {/* Tabs Bar */}
        <div className="flex border-b border-slate-200 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('clinics')}
            className={`pb-3 px-4 text-sm font-semibold transition-all cursor-pointer relative ${
              activeTab === 'clinics'
                ? 'text-[#0F56B3] border-b-2 border-[#0F56B3]'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Your Clinics</span>
            <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-medium">
              {availableBranches.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            className={`pb-3 px-4 text-sm font-semibold transition-all cursor-pointer relative ${
              activeTab === 'pending'
                ? 'text-[#0F56B3] border-b-2 border-[#0F56B3]'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Pending Requests</span>
            {pendingInvites.length > 0 && (
              <span className="ml-2 rounded-full bg-amber-500 px-2 py-0.5 text-xs text-white font-medium">
                {pendingInvites.length}
              </span>
            )}
          </button>
        </div>

        {/* Tab 1: Your Clinics */}
        {activeTab === 'clinics' && (
          <div className="space-y-4">
            {availableBranches.length === 0 ? (
              /* Zero-Facility State / Onboarding Guidance */
              <div className="rounded-2xl border border-slate-200/90 bg-white p-10 text-center shadow-xs">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0F56B3] ring-8 ring-blue-50/50">
                  <Building2 className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">No Clinics / Hospitals Assigned</h3>
                <p className="mt-2 text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  Your account is authenticated, but no active clinic or hospital branch has been
                  assigned to your profile yet.
                </p>

                {pendingInvites.length > 0 ? (
                  <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/80 p-4 max-w-md mx-auto text-left">
                    <p className="text-xs font-semibold text-amber-900">
                      You have {pendingInvites.length} pending clinic invitation waiting!
                    </p>
                    <p className="mt-1 text-[11px] text-amber-700">
                      Switch to the &ldquo;Pending Requests&rdquo; tab to review and accept your invitation.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('pending')}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-amber-700 cursor-pointer"
                    >
                      <span>Review Pending Requests</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 max-w-md mx-auto text-left">
                    <div className="flex items-start gap-2.5">
                      <Info className="h-4 w-4 text-[#0F56B3] shrink-0 mt-0.5" />
                      <div className="text-xs text-slate-600 space-y-1">
                        <p className="font-semibold text-slate-800">What to do next:</p>
                        <p>1. Contact your clinic administrator to send an invitation to your phone ({userContact}).</p>
                        <p>2. Once invited, you will receive an SMS and the clinic will appear in Pending Requests.</p>
                        <p>3. If you represent an organization wanting to onboard a new branch, contact Welldone Health Support.</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5 text-slate-400" />
                    <span>Sign Out & Switch Account</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Accessible Clinic Cards */
              availableBranches.map((branch) => {
                const isCurrentlyActive =
                  Boolean(currentBranch?.id) && String(currentBranch?.id) === String(branch.id)

                return (
                  <div
                    key={String(branch.id)}
                    className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    {/* Left: Square Avatar & Details */}
                    <div className="flex items-start gap-4">
                      <img
                        src="/images/branch_placeholder.png"
                        alt={branch.name || 'Branch'}
                        className="h-20 w-20 sm:h-[90px] sm:w-[90px] rounded-xl object-cover border border-slate-200/70 shadow-xs shrink-0"
                      />

                      <div className="space-y-1">
                        <div className="text-sm text-slate-600">
                          Branch -{' '}
                          <span className="font-bold text-slate-900">{branch.name}</span>
                        </div>
                        <div className="text-sm font-semibold text-slate-800">
                          {String(branch.establishment_name || branch.name || 'Healthcare Facility')}
                        </div>
                        <div className="text-xs text-slate-500">
                          {branch.location || 'Main Medical Center'}
                        </div>
                        <p className="text-xs text-slate-500 pt-0.5">
                          You are a{' '}
                          <span className="font-semibold text-slate-800">{roleName}</span> here.
                        </p>
                        {isCurrentlyActive && (
                          <div className="pt-1">
                            <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-[#0F56B3]">
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Currently Active Session</span>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right: Action Button */}
                    <div className="sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSelectFacility(branch)}
                        className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-[#0F56B3] px-6 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] cursor-pointer"
                      >
                        <span>Go to Clinic</span>
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )}

        {/* Tab 2: Pending Requests */}
        {activeTab === 'pending' && (
          <div className="space-y-4">
            {pendingInvites.length === 0 ? (
              <div className="rounded-2xl border border-slate-200/90 bg-white p-10 text-center shadow-xs">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Mail className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-slate-800">No Pending Requests</h3>
                <p className="mt-1 text-xs text-slate-500">
                  You have no pending invitations to join a clinic or hospital at this moment.
                </p>
              </div>
            ) : (
              pendingInvites.map((invite) => (
                <div
                  key={String(invite.id)}
                  className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  {/* Left: Square Avatar & Details */}
                  <div className="flex items-start gap-4">
                    <img
                      src="/images/branch_placeholder.png"
                      alt={invite.branchName}
                      className="h-20 w-20 sm:h-[90px] sm:w-[90px] rounded-xl object-cover border border-slate-200/70 shadow-xs shrink-0"
                    />

                    <div className="space-y-1">
                      <div className="text-sm text-slate-600">
                        Branch -{' '}
                        <span className="font-bold text-slate-900">{invite.branchName}</span>
                      </div>
                      <div className="text-sm font-semibold text-slate-800">
                        {invite.establishmentName}
                      </div>
                      <div className="text-xs text-slate-500">{invite.address}</div>
                      <p className="text-xs text-slate-500 pt-0.5">
                        You are invited as a{' '}
                        <span className="font-semibold text-slate-800">{invite.roleName}</span>.
                      </p>
                      <div>
                        <span className="inline-block rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                          Pending Approval
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Accept & Reject Buttons */}
                  <div className="flex items-center gap-2.5 sm:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleAcceptInvite(invite)}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center rounded-xl bg-[#0F56B3] px-5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] cursor-pointer"
                    >
                      <span>Accept</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectInvite(invite)}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* New Clinic Modal / Guidance Dialog */}
      {newClinicModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#0F56B3]">
              <Building2 className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Add Clinic / Hospital</h3>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">
              New facility provisioning in Master Dashboard is managed through organization enterprise
              subscriptions. Please contact your organization administrator or Welldone Health
              support to activate additional branches.
            </p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setNewClinicModalOpen(false)}
                className="rounded-xl bg-[#0F56B3] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0E4FA4] cursor-pointer"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
