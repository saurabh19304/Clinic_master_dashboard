import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldAlert, ArrowLeft } from 'lucide-react'

export interface AccessDeniedProps {
  title?: string
  message?: string
}

/**
 * AccessDenied: Reusable 403 Forbidden presentation for restricted routes and actions.
 *
 * Communicates:
 * - Access denied
 * - The user is authenticated but does not have permission for this resource.
 * - Provides a sensible way to return to the dashboard.
 * - Does not expose backend implementation details.
 */
export const AccessDenied: React.FC<AccessDeniedProps> = ({
  title = 'Access Denied',
  message = 'You are signed in, but your role in the active facility does not have permission to access this resource.',
}) => {
  const navigate = useNavigate()

  return (
    <section
      aria-label="Access Denied"
      className="flex flex-1 flex-col items-center justify-center rounded-[24px] border border-slate-200/80 bg-white p-6 sm:p-10 shadow-2xs text-center min-h-[400px]"
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-8 ring-amber-50/50">
        <ShieldAlert className="h-7 w-7" />
      </div>

      <h1 className="text-xl font-bold tracking-tight text-slate-900">
        {title}
      </h1>

      <p className="mt-2 text-xs text-slate-500 max-w-md leading-relaxed">
        {message}
      </p>

      <div className="mt-6">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F56B3] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>
      </div>
    </section>
  )
}

