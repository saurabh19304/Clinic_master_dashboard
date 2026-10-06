import React from 'react'
import { cn } from '@/lib/utils'

export type MetricCardVariant = 'primary' | 'success' | 'warning' | 'danger' | 'default'

export interface MetricCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon?: React.ReactNode
  variant?: MetricCardVariant
  className?: string
  onClick?: () => void
}

const variantIconStyles: Record<MetricCardVariant, string> = {
  primary: 'bg-[#0F56B3] text-white',
  success: 'bg-[#22C55E] text-white',
  warning: 'bg-amber-500 text-white',
  danger: 'bg-red-500 text-white',
  default: 'bg-slate-100 text-slate-600',
}

/**
 * MetricCard: Reusable KPI stat card matching the Figma design system.
 * Used on Roles, Users, Groups lists, and operational dashboards.
 */
export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  variant = 'default',
  className,
  onClick,
}) => {
  const isClickable = Boolean(onClick)

  return (
    <div
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick?.()
              }
            }
          : undefined
      }
      className={cn(
        'flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all',
        isClickable && 'cursor-pointer hover:border-slate-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3]',
        className
      )}
    >
      <div className="space-y-1">
        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          {title}
        </p>
        <p className="text-3xl font-bold tracking-tight text-slate-900 leading-tight">
          {value}
        </p>
        {subtitle && (
          <p className="text-xs text-slate-400">
            {subtitle}
          </p>
        )}
      </div>

      {icon && (
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-xs',
            variantIconStyles[variant]
          )}
        >
          {icon}
        </div>
      )}
    </div>
  )
}
