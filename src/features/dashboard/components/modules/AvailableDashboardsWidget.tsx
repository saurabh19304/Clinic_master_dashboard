import React from 'react'
import { useNavigate } from 'react-router-dom'
import { GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AvailableDashboardsWidgetProps {
  className?: string
}

/**
 * AvailableDashboardsWidget: Faithful reproduction of the "Available Dashboards"
 * widget from the Figma Master Dashboard design.
 *
 * Visual structure:
 * - Header: 6-dot drag grip handle + "Available Dashboards" title
 * - Body:
 *     - "Go to IPD" button (purple rounded icon with patient/clock glyph + label)
 *     - "Go to OPD" button (emerald rounded icon with bar chart glyph + label)
 *     - Vertical scrollbar track on right (up/down arrows + thumb pill)
 * - Footer: Centered "View all Services" link + bottom-right resizer handle
 */
export const AvailableDashboardsWidget: React.FC<AvailableDashboardsWidgetProps> = ({
  className,
}) => {
  const navigate = useNavigate()

  return (
    <div
      className={cn(
        'flex flex-col rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden select-none transition-all duration-200 hover:shadow-sm',
        className
      )}
    >
      {/* 1. Widget Header */}
      <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-3.5 bg-white">
        <GripVertical className="h-4 w-4 text-slate-400 shrink-0 cursor-grab" />
        <h2 className="text-sm font-bold text-[#0F2851] tracking-tight">
          Available Dashboards
        </h2>
      </div>

      {/* 2. Widget Body */}
      <div className="relative flex items-center justify-between px-5 py-5 bg-white flex-1 min-h-[100px]">
        {/* Dashboards List / Launchers */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 flex-1 pr-3">
          {/* Go to IPD */}
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="group flex items-center gap-3 rounded-xl p-1.5 -m-1.5 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 cursor-pointer text-left"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#9333EA] text-white shadow-2xs group-hover:scale-105 transition-transform">
              {/* Patient with clock glyph matching Figma */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <circle cx="17" cy="17" r="4" />
                <polyline points="17 15 17 17 19 17" />
              </svg>
            </div>
            <span className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-purple-700 transition-colors whitespace-nowrap">
              Go to IPD
            </span>
          </button>

          {/* Go to OPD */}
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="group flex items-center gap-3 rounded-xl p-1.5 -m-1.5 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 cursor-pointer text-left"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#10B981] text-white shadow-2xs group-hover:scale-105 transition-transform">
              {/* 3-bar chart glyph matching Figma */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
            </div>
            <span className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-emerald-700 transition-colors whitespace-nowrap">
              Go to OPD
            </span>
          </button>
        </div>

        {/* Scrollbar Track (matching Figma design) */}
        <div className="flex flex-col items-center justify-between h-14 py-0.5 text-slate-400 shrink-0">
          <svg className="h-2 w-2 fill-slate-400" viewBox="0 0 8 6">
            <polygon points="4,0 8,6 0,6" />
          </svg>
          <div className="w-1.5 h-7 rounded-full bg-slate-400/80 my-0.5" />
          <svg className="h-2 w-2 fill-slate-400" viewBox="0 0 8 6">
            <polygon points="4,6 8,0 0,0" />
          </svg>
        </div>
      </div>

      {/* 3. Widget Footer */}
      <div className="relative border-t border-slate-100 px-5 py-3 text-center bg-white">
        <button
          type="button"
          onClick={() => navigate('/services')}
          className="text-xs sm:text-sm font-semibold text-[#0052cc] hover:text-blue-700 hover:underline transition-colors cursor-pointer"
        >
          View all Services
        </button>

        {/* Diagonal Resize Grip (matching Figma design) */}
        <div className="absolute right-2.5 bottom-2 pointer-events-none select-none">
          <svg
            className="h-2.5 w-2.5 text-slate-300"
            viewBox="0 0 10 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <line x1="9" y1="2" x2="2" y2="9" />
            <line x1="9" y1="6" x2="6" y2="9" />
          </svg>
        </div>
      </div>
    </div>
  )
}
