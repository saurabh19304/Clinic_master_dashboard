import React from 'react'
import { Home, Heart, Wand2, ChevronsUpDown } from 'lucide-react'
import { BrandLogo } from '../header/BrandLogo'
import { SidebarToggle } from '../header/SidebarToggle'
import { cn } from '@/lib/utils'

interface DashboardSidebarProps {
  isCollapsed: boolean
  onToggle: () => void
  className?: string
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  isCollapsed,
  onToggle,
  className,
}) => {
  return (
    <aside
      className={cn(
        'relative flex h-full flex-col border-r border-slate-200/80 bg-white select-none transition-all duration-300 ease-in-out z-20 shrink-0',
        isCollapsed ? 'w-18 items-center py-4' : 'w-60 py-4 px-3.5',
        className
      )}
    >
      {/* 1. Sidebar Brand Header */}
      <div
        className={cn(
          'flex items-center transition-all',
          isCollapsed ? 'justify-center pb-5' : 'justify-between px-2 pb-6'
        )}
      >
        <BrandLogo collapsed={isCollapsed} />
      </div>

      {/* 2. Navigation Section: WELLDONE HOME */}
      <div className="w-full flex-1">
        {isCollapsed ? (
          /* Collapsed Rail View: Initial state on page load.
             Clicking HOME button expands the sidebar to reveal "All Services" and "Well - Done AI" */
          <div className="flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={onToggle}
              title="Click Home to show All Services & Well - Done AI"
              className="group flex flex-col items-center justify-center gap-1 rounded-xl p-2 text-center transition-all hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3]/40 active:scale-95"
            >
              <div className="flex h-7 w-7 items-center justify-center text-[#1E293B] group-hover:text-[#0F56B3] transition-colors">
                <Home className="h-5 w-5 stroke-[1.8]" />
              </div>
              <span className="text-[10px] font-bold tracking-wider text-[#1E293B] group-hover:text-[#0F56B3]">
                HOME
              </span>
            </button>

            {/* In rail mode, clicking icons also toggles/expands the sidebar */}
            <button
              type="button"
              onClick={onToggle}
              title="All Services (Click Home to expand)"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              <Heart className="h-5 w-5 stroke-[1.8]" />
            </button>

            <button
              type="button"
              onClick={onToggle}
              title="Well - Done AI (Click Home to expand)"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              <Wand2 className="h-5 w-5 stroke-[1.8]" />
            </button>
          </div>
        ) : (
          /* Expanded View: Shows "WELLDONE HOME" header and the full "All Services" & "Well - Done AI" labels.
             Clicking HOME toggles the sidebar back to compact rail mode. */
          <>
            <div className="flex items-center justify-between px-2.5 pb-2">
              <button
                type="button"
                onClick={onToggle}
                className="group flex items-center gap-1.5 text-left focus-visible:outline-none"
                title="Click to collapse sidebar"
              >
                <Home className="h-4 w-4 text-slate-500 group-hover:text-[#0F56B3] transition-colors stroke-[1.8]" />
                <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase transition-colors group-hover:text-slate-900">
                  WELLDONE HOME
                </span>
              </button>

              <SidebarToggle
                isCollapsed={false}
                onToggle={onToggle}
                className="h-7 w-7 text-slate-400 hover:text-slate-700"
              />
            </div>

            {/* Navigation Items (All Services & Well - Done AI) */}
            <nav className="space-y-1 animate-in fade-in-50 duration-200">
              {/* All Services */}
              <button
                type="button"
                title="All Services"
                className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100/70 hover:text-slate-900"
              >
                <Heart className="h-[18px] w-[18px] text-slate-500 transition-colors group-hover:text-slate-800 shrink-0 stroke-[1.8]" />
                <span className="truncate">All Services</span>
              </button>

              {/* Well - Done AI */}
              <button
                type="button"
                title="Well - Done AI"
                className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100/70 hover:text-slate-900"
              >
                <Wand2 className="h-[18px] w-[18px] text-slate-500 transition-colors group-hover:text-slate-800 shrink-0 stroke-[1.8]" />
                <span className="truncate">Well - Done AI</span>
              </button>
            </nav>
          </>
        )}
      </div>

      {/* 3. Bottom User Profile Card matching Figma */}
      <div className="mt-auto w-full pt-2">
        {isCollapsed ? (
          <div className="flex justify-center pb-1">
            <div
              title="Navin Waghmare (Pro)"
              className="h-9 w-9 overflow-hidden rounded-full ring-1 ring-slate-200 shadow-2xs cursor-pointer hover:ring-slate-300 transition-all"
            >
              <img
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80"
                alt="Navin Waghmare"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2.5 rounded-2xl p-2 hover:bg-slate-100/70 transition-colors cursor-pointer border border-transparent hover:border-slate-200/60">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-9 w-9 overflow-hidden rounded-full ring-1 ring-slate-200 shadow-2xs shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80"
                  alt="Navin Waghmare"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex flex-col">
                <span className="text-sm font-semibold text-slate-900 truncate leading-snug">
                  Navin Waghmare
                </span>
                <span className="text-xs font-medium text-slate-400 leading-none">
                  Pro
                </span>
              </div>
            </div>

            <ChevronsUpDown className="h-4 w-4 text-slate-400 shrink-0" />
          </div>
        )}
      </div>
    </aside>
  )
}
