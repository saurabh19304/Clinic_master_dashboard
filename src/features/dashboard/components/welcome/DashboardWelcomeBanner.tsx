import React from 'react'
import {
  GripVertical,
  MoreVertical,
  Sparkles,
  FileText,
  UserCheck,
  Stethoscope,
} from 'lucide-react'
import { useDashboardContext } from '../../hooks/useDashboardContext'
import { useDashboardSummary } from '../../hooks/useDashboardSummary'
import { cn } from '@/lib/utils'

interface DashboardWelcomeBannerProps {
  className?: string
}

const getGreetingTime = (): string => {
  const hour = new Date().getHours()
  if (hour < 12) return 'GOOD MORNING'
  if (hour < 17) return 'GOOD AFTERNOON'
  return 'GOOD EVENING'
}

/**
 * DashboardWelcomeBanner: Pixel-aligned reproduction of the Figma Welcome Banner.
 *
 * Key dimensions:
 * - Height: ~210px–220px on desktop (matching Figma 1024x213 proportions)
 * - Seamless top header without divider line
 * - Left: "Welcome to Welldone" + Greeting, Name, Subtitle, Sparkle tagline
 * - Center: Wide decorative elliptical ring enclosing 3 metric cards (IPD Rounds, Follow-ups, OPD Rounds)
 * - Right: "Stay organized. Stay ahead." + heartbeat badge + transparent cutout doctor portrait
 */
export const DashboardWelcomeBanner: React.FC<DashboardWelcomeBannerProps> = ({
  className,
}) => {
  const { data: context, isLoading: isContextLoading } = useDashboardContext()
  const { data: summary, isLoading: isSummaryLoading } = useDashboardSummary()

  // 1. Loading Skeleton State (exact height to prevent layout shift)
  if (isContextLoading && isSummaryLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading welcome banner"
        className={cn(
          'relative overflow-hidden rounded-2xl sm:rounded-3xl border border-blue-100/80 bg-gradient-to-r from-white via-blue-50/40 to-blue-100/30 p-4 sm:p-5 shadow-xs min-h-[200px] lg:h-[215px]',
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="h-4 w-36 rounded bg-slate-200/80 animate-pulse" />
          <div className="h-4 w-4 rounded bg-slate-200/80 animate-pulse" />
        </div>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pt-3">
          <div className="space-y-2 flex-1 max-w-sm">
            <div className="h-3 w-20 rounded bg-slate-200/80 animate-pulse" />
            <div className="h-6 w-56 rounded-lg bg-slate-200/80 animate-pulse" />
            <div className="h-3.5 w-72 rounded bg-slate-200/70 animate-pulse" />
            <div className="h-3.5 w-48 rounded bg-slate-200/60 animate-pulse pt-1" />
          </div>
          <div className="flex items-center gap-2.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[105px] w-[95px] rounded-2xl bg-white p-3 shadow-xs border border-slate-100 flex flex-col justify-between"
              >
                <div className="h-7 w-7 rounded-lg bg-slate-200/80 animate-pulse" />
                <div className="h-5 w-7 rounded bg-slate-200/80 animate-pulse" />
                <div className="h-2.5 w-12 rounded bg-slate-200/70 animate-pulse" />
              </div>
            ))}
          </div>
          <div className="hidden lg:block h-[180px] w-36 rounded-xl bg-slate-200/40 animate-pulse" />
        </div>
      </div>
    )
  }

  // 2. Context Extraction
  const user = context?.user
  const doctor = context?.doctor
  const currentFacility =
    context?.currentFacility ??
    context?.currentBranch ??
    context?.current_branch ??
    null

  const isDoctor = Boolean(doctor)
  const greetingPrefix = getGreetingTime()

  // Format clinician / user display name
  const rawName = doctor?.name || user?.name || 'Navin waghmare'
  const displayName =
    isDoctor && !rawName.toLowerCase().startsWith('dr')
      ? `Dr. ${rawName}`
      : rawName

  const facilityName = currentFacility?.name || 'Welldone Central Hospital'

  // Metric counts aligned with confirmed summary or Figma baseline
  const ipdRoundsCount =
    summary?.counts?.in_review !== undefined
      ? String(summary.counts.in_review).padStart(2, '0')
      : '04'

  const followUpsCount =
    summary?.counts?.returning_completed !== undefined
      ? String(summary.counts.returning_completed).padStart(2, '0')
      : '04'

  const opdRoundsCount =
    summary?.counts?.open !== undefined
      ? String(summary.counts.open).padStart(2, '0')
      : '04'

  return (
    <section
      aria-label="Welcome and operational summary banner"
      className={cn(
        'relative overflow-hidden rounded-2xl sm:rounded-3xl border border-blue-100/90 bg-gradient-to-r from-white via-[#F5F9FE] to-[#DFEEFD] px-5 py-3.5 sm:px-6 sm:py-4 shadow-xs select-none min-h-[205px] lg:h-[216px] flex flex-col justify-between',
        className
      )}
    >
      {/* Decorative ambient hospital lighting glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="absolute right-40 bottom-0 h-56 w-56 rounded-full bg-sky-100/40 blur-2xl" />
        <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-blue-100/30 via-slate-50/15 to-transparent" />
      </div>

      {/* Top Bar: "Welcome to Welldone" with grip handle & more menu (no border divider in Figma) */}
      <div className="relative z-1 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GripVertical className="h-4 w-4 text-slate-400" />
          <span className="text-xs sm:text-[13px] font-semibold text-slate-700">
            Welcome to Welldone
          </span>
        </div>
        <button
          type="button"
          aria-label="Banner options"
          className="text-slate-300 hover:text-slate-500 transition-colors p-0.5 rounded cursor-pointer"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="relative z-1 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 flex-1 pt-1">
        {/* Left Column: Greeting, Name, Subtitle, Tagline */}
        <div className="flex-1 max-w-sm space-y-1">
          <span className="text-[11px] font-bold tracking-wider text-[#0052cc] uppercase block">
            {greetingPrefix}
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0f2851] tracking-tight leading-tight flex items-center gap-1.5">
            <span>{displayName}</span>
            <span className="inline-block animate-wiggle text-xl" role="img" aria-label="waving hand">
              👋
            </span>
          </h1>
          <p className="text-xs text-slate-500 font-normal leading-relaxed max-w-[300px]">
            {isDoctor
              ? "You have a focused clinical day ahead. Here's What needs your attention first."
              : `Here's today's operational summary and consultation pulse for ${facilityName}.`}
          </p>
          <div className="flex items-center gap-1.5 pt-1.5 text-[11px] font-semibold text-[#0052cc]">
            <Sparkles className="h-3 w-3 text-[#0052cc] shrink-0" />
            <span>Let's make every patient interaction count.</span>
          </div>
        </div>

        {/* Center Column: 3 Metric Cards framed inside Decorative Ellipse */}
        <div className="relative flex items-center justify-center shrink-0 my-1 lg:my-0">
          {/* Subtle Elliptical Ring (matching Figma) */}
          <div className="relative flex items-center gap-2.5 sm:gap-3 rounded-full border border-blue-200/70 bg-blue-50/20 px-3.5 sm:px-5 py-2 backdrop-blur-[1px] shadow-2xs">
            {/* Card 1: IPD Rounds */}
            <div className="flex flex-col justify-between rounded-2xl bg-white p-2.5 sm:p-3 shadow-xs border border-slate-100 w-[88px] sm:w-[96px] h-[104px] sm:h-[110px] shrink-0">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-2xs">
                <FileText className="h-3.5 w-3.5" />
              </div>
              <span className="text-xl sm:text-2xl font-extrabold text-[#0f2851] leading-none">
                {ipdRoundsCount}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 whitespace-nowrap">
                IPD Rounds
              </span>
            </div>

            {/* Card 2: Follow - ups */}
            <div className="flex flex-col justify-between rounded-2xl bg-white p-2.5 sm:p-3 shadow-xs border border-slate-100 w-[88px] sm:w-[96px] h-[104px] sm:h-[110px] shrink-0">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-2xs">
                <UserCheck className="h-3.5 w-3.5" />
              </div>
              <span className="text-xl sm:text-2xl font-extrabold text-[#0f2851] leading-none">
                {followUpsCount}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 whitespace-nowrap">
                Follow - ups
              </span>
            </div>

            {/* Card 3: OPD Rounds */}
            <div className="flex flex-col justify-between rounded-2xl bg-white p-2.5 sm:p-3 shadow-xs border border-slate-100 w-[88px] sm:w-[96px] h-[104px] sm:h-[110px] shrink-0">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-2xs">
                <Stethoscope className="h-3.5 w-3.5" />
              </div>
              <span className="text-xl sm:text-2xl font-extrabold text-[#0f2851] leading-none">
                {opdRoundsCount}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 whitespace-nowrap">
                OPD Rounds
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: "Stay organized. Stay ahead. ❤️" + Doctor Portrait */}
        <div className="hidden lg:flex flex-col items-end self-stretch shrink-0 relative w-44 lg:w-48">
          {/* Floating Tagline with Heartbeat Emoji */}
          <div className="absolute top-1 right-20 flex flex-col items-center select-none z-1">
            <span className="text-[10px] font-medium text-slate-600 whitespace-nowrap">
              Stay organized. Stay ahead.
            </span>
            <div className="mt-0.5 flex items-center justify-center">
              {/* Heart with ECG Pulse glyph */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4 drop-shadow-2xs"
              >
                <path
                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  fill="#EF4444"
                />
                <path
                  d="M7 11h2l1-2 2 4 1-2h2"
                  stroke="#FDE047"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Doctor Portrait positioned at bottom right */}
          <div className="absolute bottom-0 right-0 -mr-2 -mb-3.5 sm:-mb-4 pointer-events-none select-none">
            <img
              src="/images/doctor_portrait.png"
              alt="Dr. Navin waghmare"
              className="h-[190px] lg:h-[205px] w-auto object-contain object-bottom drop-shadow-xs"
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
