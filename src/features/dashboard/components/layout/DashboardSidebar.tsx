import React from 'react'
import { NavLink, Link } from 'react-router-dom'
import {
  Home,
  Heart,
  Wand2,
  Users,
  UsersRound,
  Building2,
  UserCheck,
  Stethoscope,
  ShieldCheck,
  ChevronsUpDown,
} from 'lucide-react'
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
  // Navigation sections for the Master Dashboard control center
  const mainNavItems = [
    { label: 'Dashboard', path: '/dashboard', icon: Home },
    { label: 'All Services', path: '/services', icon: Heart },
  ]

  const adminNavItems = [
    { label: 'Users', path: '/users', icon: Users },
    { label: 'User Groups', path: '/groups', icon: UsersRound },
    { label: 'Departments', path: '/departments', icon: Building2 },
    { label: 'Staff', path: '/staff', icon: UserCheck },
    { label: 'Doctors', path: '/doctors', icon: Stethoscope },
    { label: 'Permissions', path: '/permissions', icon: ShieldCheck },
  ]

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
          isCollapsed ? 'justify-center pb-5' : 'justify-between px-2 pb-5'
        )}
      >
        <Link to="/dashboard" className="focus-visible:outline-none">
          <BrandLogo collapsed={isCollapsed} />
        </Link>
      </div>

      {/* 2. Navigation Area */}
      <div className="w-full flex-1 overflow-y-auto no-scrollbar space-y-4">
        {isCollapsed ? (
          /* Collapsed Rail View */
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={onToggle}
              title="Click Home to expand menu"
              className="group flex flex-col items-center justify-center gap-1 rounded-xl p-2 text-center transition-all hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3]/40 active:scale-95"
            >
              <div className="flex h-7 w-7 items-center justify-center text-[#1E293B] group-hover:text-[#0F56B3] transition-colors">
                <Home className="h-5 w-5 stroke-[1.8]" />
              </div>
              <span className="text-[10px] font-bold tracking-wider text-[#1E293B] group-hover:text-[#0F56B3]">
                HOME
              </span>
            </button>

            <div className="my-1 h-px w-8 bg-slate-200" />

            {/* Quick Rail Nav Icons */}
            {mainNavItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={item.label}
                  className={({ isActive }) =>
                    cn(
                      'flex h-9 w-9 items-center justify-center rounded-xl transition-colors',
                      isActive
                        ? 'bg-blue-50 text-[#0F56B3] font-semibold'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-slate-800'
                    )
                  }
                >
                  <Icon className="h-5 w-5 stroke-[1.8]" />
                </NavLink>
              )
            })}

            <div className="my-1 h-px w-8 bg-slate-200" />

            {/* Admin Rail Icons */}
            {adminNavItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={item.label}
                  className={({ isActive }) =>
                    cn(
                      'flex h-9 w-9 items-center justify-center rounded-xl transition-colors',
                      isActive
                        ? 'bg-blue-50 text-[#0F56B3] font-semibold'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-slate-800'
                    )
                  }
                >
                  <Icon className="h-4.5 w-4.5 stroke-[1.8]" />
                </NavLink>
              )
            })}
          </div>
        ) : (
          /* Expanded View */
          <>
            {/* WELLDONE HOME Section */}
            <div>
              <div className="flex items-center justify-between px-2.5 pb-2">
                <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  WELLDONE HOME
                </span>
                <SidebarToggle
                  isCollapsed={false}
                  onToggle={onToggle}
                  className="h-7 w-7 text-slate-400 hover:text-slate-700"
                />
              </div>

              <nav className="space-y-1">
                {mainNavItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        cn(
                          'group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-blue-50/80 text-[#0F56B3] font-semibold'
                            : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                        )
                      }
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0 stroke-[1.8]" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  )
                })}

                {/* Well - Done AI Static Action */}
                <button
                  type="button"
                  title="Well - Done AI"
                  className="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100/70 hover:text-slate-900"
                >
                  <Wand2 className="h-[18px] w-[18px] text-slate-500 transition-colors group-hover:text-slate-800 shrink-0 stroke-[1.8]" />
                  <span className="truncate">Well - Done AI</span>
                </button>
              </nav>
            </div>

            {/* CONTROL CENTER / ADMINISTRATION Section */}
            <div>
              <div className="px-2.5 pt-3 pb-2">
                <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Control Center
                </span>
              </div>

              <nav className="space-y-1">
                {adminNavItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        cn(
                          'group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-blue-50/80 text-[#0F56B3] font-semibold'
                            : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                        )
                      }
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0 stroke-[1.8]" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  )
                })}
              </nav>
            </div>
          </>
        )}
      </div>

      {/* 3. Bottom User Profile Card */}
      <div className="mt-auto w-full pt-3 border-t border-slate-100">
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
