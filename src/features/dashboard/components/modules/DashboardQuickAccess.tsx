import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  ClipboardList,
  UserRound,
  HeartPulse,
  Receipt,
  LayoutGrid,
  ArrowUpRight,
  RotateCw,
  AlertCircle,
  Layers,
} from 'lucide-react'
import { useDashboardModules } from '../../hooks/useDashboardModules'
import type { DashboardModuleItem } from '../../types/modules.types'
import { cn } from '@/lib/utils'

interface DashboardQuickAccessProps {
  className?: string
}

interface ModuleVisualMeta {
  icon: React.ComponentType<{ className?: string }>
  iconColor: string
  iconBg: string
}

/**
 * Presentation-only visual mapping from confirmed module KEY -> icon/styling.
 * Does NOT govern module visibility (the BFF /modules/ response is authoritative).
 */
const MODULE_VISUAL_MAP: Record<string, ModuleVisualMeta> = {
  opd_appointments: {
    icon: CalendarDays,
    iconColor: 'text-blue-600',
    iconBg: 'bg-blue-50 border-blue-100/90 group-hover:bg-blue-100/80',
  },
  opd_registry: {
    icon: ClipboardList,
    iconColor: 'text-emerald-600',
    iconBg: 'bg-emerald-50 border-emerald-100/90 group-hover:bg-emerald-100/80',
  },
  patient_profiles: {
    icon: UserRound,
    iconColor: 'text-purple-600',
    iconBg: 'bg-purple-50 border-purple-100/90 group-hover:bg-purple-100/80',
  },
  abha: {
    icon: HeartPulse,
    iconColor: 'text-rose-600',
    iconBg: 'bg-rose-50 border-rose-100/90 group-hover:bg-rose-100/80',
  },
  billing: {
    icon: Receipt,
    iconColor: 'text-amber-600',
    iconBg: 'bg-amber-50 border-amber-100/90 group-hover:bg-amber-100/80',
  },
}

/** Fallback presentation for unknown module keys to prevent crashing or hiding */
const DEFAULT_MODULE_VISUAL: ModuleVisualMeta = {
  icon: LayoutGrid,
  iconColor: 'text-slate-600',
  iconBg: 'bg-slate-50 border-slate-200/90 group-hover:bg-slate-100/80',
}

/**
 * DashboardQuickAccess: Renders authorized healthcare modules returned by
 * GET /apiV1/master-dashboard/modules/ via useDashboardModules().
 *
 * Principles:
 * 1. Backend is authoritative: no client-side role whitelists or competing permission maps.
 * 2. Uses module.label for user-facing display.
 * 3. Uses module.path for navigation.
 * 4. Graceful handling of loading, error with retry, and valid empty responses.
 * 5. Unknown keys render with a safe generic icon rather than hiding or crashing.
 */
export const DashboardQuickAccess: React.FC<DashboardQuickAccessProps> = ({
  className,
}) => {
  const navigate = useNavigate()
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useDashboardModules()

  // 1. Loading Skeleton State
  if (isLoading) {
    return (
      <section
        aria-busy="true"
        aria-label="Loading available modules"
        className={cn('space-y-3', className)}
      >
        <div className="space-y-1">
          <div className="h-5 w-36 rounded bg-slate-200/80 animate-pulse" />
          <div className="h-3.5 w-64 rounded bg-slate-200/70 animate-pulse" />
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((key) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs animate-pulse"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="h-10 w-10 rounded-xl bg-slate-200 shrink-0" />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="h-3.5 w-24 rounded bg-slate-200" />
                  <div className="h-2.5 w-14 rounded bg-slate-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  // 2. Error State with Retry
  if (isError && !data) {
    return (
      <section
        role="alert"
        aria-live="assertive"
        className={cn(
          'flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50/70 p-4 text-red-950 shadow-2xs',
          className
        )}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600 shadow-2xs">
            <AlertCircle className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-red-900 leading-tight">
              Failed to load available modules
            </h3>
            <p className="text-xs text-red-700 mt-0.5">
              {error instanceof Error
                ? error.message
                : 'Unable to retrieve authorized module listing from the server.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 shadow-2xs hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
        >
          <RotateCw className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')} />
          <span>{isFetching ? 'Retrying...' : 'Retry'}</span>
        </button>
      </section>
    )
  }

  const modules: DashboardModuleItem[] = data?.modules ?? []

  // 3. Valid Empty State (Zero modules returned for this user/facility)
  if (modules.length === 0) {
    return (
      <section
        aria-label="Available Modules"
        className={cn('space-y-3', className)}
      >
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Quick Access
          </h2>
          <p className="text-xs text-slate-500">
            Authorized healthcare services and clinical modules
          </p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-7 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-2.5">
            <Layers className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold text-slate-700">
            No Modules Available
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mt-1">
            No clinical or administrative modules are authorized for your active facility account.
          </p>
        </div>
      </section>
    )
  }

  // 4. Success State: Render backend-authorized module tiles
  return (
    <section
      aria-label="Quick Access Modules"
      className={cn('space-y-3', className)}
    >
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              Quick Access
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {modules.length} {modules.length === 1 ? 'Module' : 'Modules'}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Authorized clinical and operational service modules for active facility
          </p>
        </div>
      </div>

      {/* Module Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {modules.map((module) => {
          const visual = MODULE_VISUAL_MAP[module.key] ?? DEFAULT_MODULE_VISUAL
          const IconComponent = visual.icon

          return (
            <button
              key={module.key}
              type="button"
              onClick={() => navigate(module.path)}
              className="group relative flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5 text-left shadow-2xs transition-all hover:border-[#0F56B3]/40 hover:bg-slate-50/50 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3] active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                {/* Visual Icon Box */}
                <div
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors',
                    visual.iconBg
                  )}
                >
                  <IconComponent className={cn('h-5 w-5', visual.iconColor)} />
                </div>

                {/* Module Label */}
                <div className="min-w-0 flex-1">
                  <h3
                    className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-[#0F56B3] transition-colors truncate"
                    title={module.label}
                  >
                    {module.label}
                  </h3>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    Launch module
                  </p>
                </div>
              </div>

              {/* Action Indicator Icon */}
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-300 group-hover:bg-blue-50 group-hover:text-[#0F56B3] transition-all">
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
