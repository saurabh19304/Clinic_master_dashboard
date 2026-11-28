import React from 'react'
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Activity,
  AlertTriangle,
  UserPlus,
  Users,
  RotateCw,
  AlertCircle,
} from 'lucide-react'
import { useDashboardSummary } from '../../hooks/useDashboardSummary'
import { MetricCard } from '@/components/shared/MetricCard'
import { cn } from '@/lib/utils'

interface DashboardSummaryCardsProps {
  className?: string
}

const formatLastUpdated = (isoString?: string): string => {
  if (!isoString) return 'Just now'
  try {
    const date = new Date(isoString)
    if (Number.isNaN(date.getTime())) return 'Just now'
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date)
  } catch {
    return 'Just now'
  }
}

/**
 * DashboardSummaryCards: Operational Summary KPI section matching the confirmed BFF contract.
 * Consumes GET /apiV1/master-dashboard/summary/ via useDashboardSummary().
 *
 * Confirmed Fields:
 * - total, completed, completed_percentage, open, in_review, delayed,
 *   first_visit_completed, returning_completed, generated_at
 *
 * Visual Hierarchy:
 * - Primary: Total Consultations, Completed (with completed_percentage), Open Queue
 * - Secondary: In Review, Delayed, First Visit, Returning
 * - Header: Section title, "Last updated" indicator, and manual query refetch trigger
 */
export const DashboardSummaryCards: React.FC<DashboardSummaryCardsProps> = ({
  className,
}) => {
  const {
    data: summary,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useDashboardSummary()

  // 1. Loading Skeleton State (prevents misleading zero values while loading)
  if (isLoading) {
    return (
      <section
        aria-busy="true"
        aria-label="Loading operational summary"
        className={cn('space-y-4', className)}
      >
        {/* Skeleton Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="space-y-1">
            <div className="h-5 w-44 rounded bg-slate-200/80 animate-pulse" />
            <div className="h-3.5 w-64 rounded bg-slate-200/70 animate-pulse" />
          </div>
          <div className="h-7 w-36 rounded-lg bg-slate-200/80 animate-pulse" />
        </div>

        {/* Primary Row Skeletons (3 Cards) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((key) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs animate-pulse"
            >
              <div className="space-y-2 flex-1">
                <div className="h-3 w-28 rounded bg-slate-200" />
                <div className="h-8 w-20 rounded bg-slate-200" />
                <div className="h-3 w-36 rounded bg-slate-200" />
              </div>
              <div className="h-11 w-11 rounded-xl bg-slate-200 shrink-0 ml-4" />
            </div>
          ))}
        </div>

        {/* Secondary Row Skeletons (4 Cards) */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((key) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs animate-pulse"
            >
              <div className="space-y-1.5 flex-1">
                <div className="h-2.5 w-20 rounded bg-slate-200" />
                <div className="h-7 w-14 rounded bg-slate-200" />
                <div className="h-2.5 w-28 rounded bg-slate-200" />
              </div>
              <div className="h-10 w-10 rounded-xl bg-slate-200 shrink-0 ml-3" />
            </div>
          ))}
        </div>
      </section>
    )
  }

  // 2. Error State with manual Retry Trigger
  if (isError && !summary) {
    return (
      <section
        role="alert"
        aria-live="assertive"
        className={cn(
          'flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/70 p-5 text-red-950 shadow-2xs',
          className
        )}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 shadow-2xs">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-red-900 leading-tight">
              Failed to load Operational Summary
            </h3>
            <p className="text-xs text-red-700 mt-0.5">
              {error instanceof Error
                ? error.message
                : 'Unable to retrieve current operational metrics from the server.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-800 shadow-2xs hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
        >
          <RotateCw className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')} />
          <span>{isFetching ? 'Retrying...' : 'Retry'}</span>
        </button>
      </section>
    )
  }

  // 3. Normalized Operational Summary Presentation
  const counts = summary?.counts ?? {
    total: 0,
    completed: 0,
    open: 0,
    in_review: 0,
    delayed: 0,
    first_visit_completed: 0,
    returning_completed: 0,
  }

  const completedPercentage = summary?.completed_percentage ?? 0
  const lastUpdated = formatLastUpdated(summary?.generated_at)
  const isZeroState = counts.total === 0

  return (
    <section
      aria-label="Today's Operational Summary"
      className={cn('space-y-4', className)}
    >
      {/* Header Bar: Title, Subtitle, Last Updated Timestamp & Refresh Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
              Operational Summary
            </h2>
            {isZeroState && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                No consultations today
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Real-time consultation and patient queue metrics for active facility
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Last Updated Timestamp */}
          <span className="text-xs text-slate-400">
            Last updated: <span className="font-medium text-slate-600">{lastUpdated}</span>
          </span>

          {/* Manual Query Refetch Button */}
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            title="Refresh operational summary metrics"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3] active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <RotateCw
              className={cn(
                'h-3.5 w-3.5 text-slate-400 transition-transform',
                isFetching && 'animate-spin text-[#0F56B3]'
              )}
            />
            <span className="hidden xs:inline">{isFetching ? 'Refreshing' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Row (3 Cards: Total, Completed, Open Queue) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* 1. Total Consultations */}
        <MetricCard
          title="Total Consultations"
          value={counts.total}
          subtitle="Today's registered consults"
          icon={<CalendarDays className="h-5 w-5" />}
          variant="primary"
        />

        {/* 2. Completed (with Completion Percentage Association) */}
        <MetricCard
          title="Completed"
          value={counts.completed}
          subtitle={`${completedPercentage.toFixed(1)}% of total volume`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          variant="success"
        />

        {/* 3. Open Queue */}
        <MetricCard
          title="Open Queue"
          value={counts.open}
          subtitle="Awaiting doctor consultation"
          icon={<Clock className="h-5 w-5" />}
          variant="default"
        />
      </div>

      {/* Secondary Operational Flow Row (4 Cards: In Review, Delayed, First Visit, Returning) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {/* 4. In Review */}
        <MetricCard
          title="In Review"
          value={counts.in_review}
          subtitle="Triage & diagnostic review"
          icon={<Activity className="h-4 w-4" />}
          variant="default"
        />

        {/* 5. Delayed */}
        <MetricCard
          title="Delayed"
          value={counts.delayed}
          subtitle={
            counts.delayed > 0
              ? 'Exceeding target wait time'
              : 'Within target wait window'
          }
          icon={<AlertTriangle className="h-4 w-4" />}
          variant={counts.delayed > 0 ? 'warning' : 'default'}
        />

        {/* 6. First Visit */}
        <MetricCard
          title="First Visit"
          value={counts.first_visit_completed}
          subtitle="New patient intake"
          icon={<UserPlus className="h-4 w-4" />}
          variant="default"
        />

        {/* 7. Returning */}
        <MetricCard
          title="Returning"
          value={counts.returning_completed}
          subtitle="Follow-up consultations"
          icon={<Users className="h-4 w-4" />}
          variant="default"
        />
      </div>
    </section>
  )
}
