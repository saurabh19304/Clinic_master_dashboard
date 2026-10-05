import React from 'react'
import { NavLink, Link } from 'react-router-dom'
import {
  Home,
  HeartHandshake,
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
import { usePermissions } from '@/features/auth/hooks/usePermissions'
import { useDashboardContext } from '@/features/dashboard/hooks/useDashboardContext'

interface DashboardSidebarProps {
  isCollapsed: boolean
  onToggle: () => void
  className?: string
}

/**
 * WelldoneAiIcon: Matches the dual 4-point sparkle star from the Figma design
 */
const WelldoneAiIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Main 4-point sparkle star */}
    <path d="M10 2C10 6.4 6.4 10 2 10C6.4 10 10 13.6 10 18C10 13.6 13.6 10 18 10C13.6 10 10 6.4 10 2Z" />
    {/* Secondary small 4-point sparkle star */}
    <path d="M18 14C18 16.2 16.2 18 14 18C16.2 18 18 19.8 18 22C18 19.8 19.8 18 22 18C19.8 18 18 16.2 18 14Z" />
  </svg>
)

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  isCollapsed,
  onToggle,
  className,
}) => {
  const { can } = usePermissions()
  const { data: context } = useDashboardContext()

  // Primary navigation items - consistent in both collapsed rail and expanded sidebar
  const mainNavItems = [
    { label: 'Dashboard', path: '/dashboard', icon: Home, isRoute: true },
    { label: 'All Services', path: '/services', icon: HeartHandshake, isRoute: true },
    { label: 'Well - Done AI', path: '#ai', icon: WelldoneAiIcon, isRoute: false },
  ]

  interface NavItem {
    label: string
    path: string
    icon: React.ComponentType<{ className?: string }>
    isRoute?: boolean
    permission?: string
  }

  // Control Center administration items
  // RBAC_BACKEND_CONTRACT_PENDING: Backend authorization keys for administrative pages
  // (users, groups, departments, staff, doctors, permissions) are not yet confirmed by the backend.
  // We do NOT invent fake permission strings (e.g. 'users.view').
  // These entries are preserved until backend contract definition is finalized.
  const adminNavItems: NavItem[] = [
    { label: 'Users', path: '/users', icon: Users },
    { label: 'User Groups', path: '/groups', icon: UsersRound },
    { label: 'Departments', path: '/departments', icon: Building2 },
    { label: 'Staff', path: '/staff', icon: UserCheck },
    { label: 'Doctors', path: '/doctors', icon: Stethoscope },
    { label: 'Permissions', path: '/permissions', icon: ShieldCheck },
  ]

  // Gating helper: only filters when a confirmed permission is attached.
  // Unconfirmed/pending items without permission requirements remain preserved.
  const isItemVisible = (item: NavItem) => {
    if (!item.permission) {
      return true
    }
    return can(item.permission)
  }

  const visibleAdminItems = adminNavItems.filter(isItemVisible)

  const userName = context?.user?.name || 'Healthcare User'
  const roleName = context?.role?.name || 'Practitioner'
  const initials =
    userName
      .replace(/^(dr|mr|mrs|ms)\.?\s+/i, '')
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'WD'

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
          isCollapsed ? 'flex-col gap-3 pb-3' : 'justify-between px-2 pb-4'
        )}
      >
        <Link to="/dashboard" className="focus-visible:outline-none" title="Well-done Health">
          <BrandLogo collapsed={isCollapsed} />
        </Link>
        {isCollapsed && (
          <SidebarToggle
            isCollapsed={true}
            onToggle={onToggle}
            className="h-7 w-7 text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          />
        )}
      </div>

      {/* 2. Navigation Area */}
      <div className="w-full flex-1 overflow-y-auto no-scrollbar space-y-3">
        {isCollapsed ? (
          /* Collapsed Rail View: 1-to-1 matching items with expanded view */
          <div className="flex flex-col items-center gap-1.5">
            <div className="mb-1 h-px w-8 bg-slate-200" />

            {/* Main Rail Nav Icons (Dashboard, All Services, Well-Done AI) */}
            {mainNavItems.map((item) => {
              const Icon = item.icon
              if (item.isRoute) {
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
                    <Icon className="h-[18px] w-[18px] stroke-[1.8]" />
                  </NavLink>
                )
              }
              return (
                <button
                  key={item.label}
                  type="button"
                  title={item.label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                >
                  <Icon className="h-[18px] w-[18px] stroke-[1.8]" />
                </button>
              )
            })}

            {/* Admin Rail Icons: Rendered only if user has authorized items */}
            {visibleAdminItems.length > 0 && (
              <>
                <div className="my-2 h-px w-8 bg-slate-200" />
                {visibleAdminItems.map((item) => {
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
                      <Icon className="h-[18px] w-[18px] stroke-[1.8]" />
                    </NavLink>
                  )
                })}
              </>
            )}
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
                  className="h-7 w-7 text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                />
              </div>

              <nav className="space-y-1">
                {mainNavItems.map((item) => {
                  const Icon = item.icon
                  if (item.isRoute) {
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
                  }
                  return (
                    <button
                      key={item.label}
                      type="button"
                      title={item.label}
                      className="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100/70 hover:text-slate-900"
                    >
                      <Icon className="h-[18px] w-[18px] text-slate-500 transition-colors group-hover:text-slate-800 shrink-0 stroke-[1.8]" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* CONTROL CENTER / ADMINISTRATION Section: Conditionally displayed */}
            {visibleAdminItems.length > 0 && (
              <div>
                <div className="px-2.5 pt-3 pb-2">
                  <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    Control Center
                  </span>
                </div>

                <nav className="space-y-1">
                  {visibleAdminItems.map((item) => {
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
            )}
          </>
        )}
      </div>

      {/* 3. Bottom User Profile Card */}
      <div className="mt-auto w-full pt-3 border-t border-slate-100">
        {isCollapsed ? (
          <div className="flex justify-center pb-1">
            <div
              title={`${userName} (${roleName})`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F56B3]/10 text-[#0F56B3] ring-1 ring-slate-200 text-xs font-semibold shadow-2xs cursor-pointer hover:ring-slate-300 transition-all"
            >
              <span>{initials}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2.5 rounded-2xl p-2 hover:bg-slate-100/70 transition-colors cursor-pointer border border-transparent hover:border-slate-200/60">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F56B3]/10 text-[#0F56B3] ring-1 ring-slate-200 text-xs font-semibold shadow-2xs shrink-0">
                <span>{initials}</span>
              </div>
              <div className="min-w-0 flex flex-col">
                <span className="text-sm font-semibold text-slate-900 truncate leading-snug">
                  {userName}
                </span>
                <span className="text-xs font-medium text-slate-400 leading-none truncate max-w-[120px]">
                  {roleName}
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
